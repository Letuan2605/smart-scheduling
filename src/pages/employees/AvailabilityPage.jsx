/**
 * File: src/pages/employees/AvailabilityPage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Đăng ký lịch rảnh/bận hằng tuần (US08)
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { Check, X, CheckCheck, Clock, Send } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  getMyAvailability,
  saveMyAvailability,
  subscribeAvailability,
  addDays,
  toISO,
} from "../../services/availabilityService.js";
import {
  PageCard,
  PageHeader,
  PeriodControl,
  Alert,
  StatusPill,
} from "../../components/PageKit.jsx";
import Button from "../../components/Button.jsx";

export default function AvailabilityPage() {
  const { user } = useAuth();
  const employeeId = user?.employeeId || user?.id || "NV001";

  const [weekMonday, setWeekMonday] = useState("");
  const [data, setData] = useState(null);
  const [slots, setSlots] = useState({});
  const [initialSlots, setInitialSlots] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const loadData = useCallback(async (targetMonday) => {
    setLoading(true);
    try {
      const res = await getMyAvailability({
        weekMonday: targetMonday,
        employeeId,
      });
      setData(res);
      setWeekMonday(res.weekMonday);
      setSlots(res.slots || {});
      setInitialSlots(res.slots || {});
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Không thể tải dữ liệu." });
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    loadData(weekMonday);
    const unsub = subscribeAvailability(() => {
      // Tự động đồng bộ nếu có thay đổi từ hệ thống
      if (weekMonday) loadData(weekMonday);
    });
    return unsub;
  }, [loadData, weekMonday]);

  // Điều hướng tuần
  const handlePrevWeek = () => {
    if (!weekMonday) return;
    const [y, m, d] = weekMonday.split("-").map(Number);
    const prev = addDays(new Date(y, m - 1, d), -7);
    const prevIso = toISO(prev);
    setAlert(null);
    loadData(prevIso);
  };

  const handleNextWeek = () => {
    if (!weekMonday) return;
    const [y, m, d] = weekMonday.split("-").map(Number);
    const next = addDays(new Date(y, m - 1, d), 7);
    const nextIso = toISO(next);
    setAlert(null);
    loadData(nextIso);
  };

  const handleCurrentWeek = () => {
    setAlert(null);
    loadData("");
  };

  // Toggle slot: available -> busy -> available
  const handleToggleSlot = (dayIndex, shiftName) => {
    if (data?.isLocked) return;
    const key = `${dayIndex}_${shiftName}`;
    const cur = slots[key];
    const next = cur === "available" ? "busy" : "available";
    setSlots((prev) => ({ ...prev, [key]: next }));
  };

  const handleSetAll = (type) => {
    if (data?.isLocked || !data?.shifts || !data?.days) return;
    const next = {};
    data.days.forEach((d) => {
      data.shifts.forEach((s) => {
        next[`${d.dayIndex}_${s.name}`] = type;
      });
    });
    setSlots(next);
  };

  const isDirty = useMemo(() => {
    return JSON.stringify(slots) !== JSON.stringify(initialSlots);
  }, [slots, initialSlots]);

  const handleSubmit = async () => {
    if (data?.isLocked || submitting) return;
    setSubmitting(true);
    setAlert(null);
    try {
      await saveMyAvailability({
        employeeId,
        weekMonday,
        slots,
      });
      setInitialSlots({ ...slots });
      setAlert({
        type: "success",
        message: "Đã lưu đăng ký lịch rảnh thành công. Quản lý đã nhận được thông tin.",
      });
      await loadData(weekMonday);
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Gửi đăng ký thất bại, vui lòng thử lại.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const deadlineFormatted = useMemo(() => {
    if (!data?.deadlineAt) return "";
    const dl = new Date(data.deadlineAt);
    return `${String(dl.getHours()).padStart(2, "0")}:${String(dl.getMinutes()).padStart(2, "0")} Thứ Sáu ${String(dl.getDate()).padStart(2, "0")}/${String(dl.getMonth() + 1).padStart(2, "0")}/${dl.getFullYear()}`;
  }, [data?.deadlineAt]);

  return (
    <div className="space-y-4">
      {/* 1. Header chuẩn */}
      <PageHeader
        title="Đăng ký lịch rảnh / bận"
        subtitle="Đăng ký ca làm việc bạn có thể nhận trong tuần để Quản lý xếp lịch phù hợp."
        action={
          <Button
            variant="primary"
            icon={<Send className="w-4 h-4" />}
            onClick={handleSubmit}
            disabled={data?.isLocked || submitting || !isDirty}
            title={data?.isLocked ? "Đã quá hạn đăng ký cho tuần này" : !isDirty ? "Chưa có thay đổi mới" : ""}
          >
            {submitting ? "Đang gửi..." : "Gửi đăng ký"}
          </Button>
        }
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* 2. Khung nội dung chính */}
      <PageCard>
        {/* Thanh công cụ: Chọn tuần và thông tin hạn chót */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <PeriodControl
            label={data?.weekLabel || "Đang tải tuần..."}
            onPrev={handlePrevWeek}
            onNext={handleNextWeek}
            onToday={handleCurrentWeek}
            todayLabel="Tuần này"
          />

          <div className="flex flex-wrap items-center gap-2">
            {data?.isPastDeadline ? (
              <StatusPill tone="danger">
                Đã hết hạn đăng ký ({deadlineFormatted})
              </StatusPill>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                Hạn chót: {deadlineFormatted}
              </span>
            )}

            {data?.submittedAt && (
              <StatusPill tone={isDirty ? "warning" : "success"}>
                {isDirty ? "Có thay đổi chưa gửi" : "Đã gửi đăng ký"}
              </StatusPill>
            )}
          </div>
        </div>

        {/* Thao tác chọn nhanh & Chú thích */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={<CheckCheck className="w-4 h-4" />}
              onClick={() => handleSetAll("available")}
              disabled={data?.isLocked || loading}
            >
              Chọn tất cả rảnh
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleSetAll("busy")}
              disabled={data?.isLocked || loading}
            >
              Chọn tất cả bận
            </Button>
          </div>

          {/* Chú giải */}
          <div className="flex items-center gap-4 text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#EEF2FB] border border-[#3F62C4] inline-block" />
              Rảnh (sẵn sàng làm)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-[#FFF0F0] border border-[#FEB2B2] inline-block" />
              Bận (không thể làm)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded bg-white border border-slate-300 inline-block" />
              Chưa đăng ký
            </span>
          </div>
        </div>

        {/* Ma trận 7 ngày x các ca */}
        <div className="overflow-x-auto border border-slate-200 rounded-xl mt-2">
          <table className="w-full text-center border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="w-32 py-3 px-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Ca làm việc
                </th>
                {data?.days?.map((day) => (
                  <th
                    key={day.dayIndex}
                    className="py-3 px-2 text-xs font-semibold text-slate-700 border-l border-slate-200"
                  >
                    <div>{day.dayName}</div>
                    <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                      {day.dateVn}
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {data?.shifts?.map((shift) => (
                <tr key={shift.id} className="hover:bg-slate-50/50">
                  <td className="py-3 px-3 text-left bg-slate-50/30 border-r border-slate-200">
                    <div className="text-xs font-semibold text-slate-800">
                      {shift.name}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {shift.startTime} – {shift.endTime}
                    </div>
                  </td>
                  {data?.days?.map((day) => {
                    const key = `${day.dayIndex}_${shift.name}`;
                    const val = slots[key];
                    const isAvail = val === "available";
                    const isBusy = val === "busy";

                    let cellStyle =
                      "bg-white border-dashed border-slate-300 text-slate-400 hover:border-[#3F62C4]";
                    if (isAvail) {
                      cellStyle =
                        "bg-[#EEF2FB] border-[#3F62C4] text-[#314FA4] font-medium shadow-xs";
                    } else if (isBusy) {
                      cellStyle =
                        "bg-[#FFF0F0] border-[#FEB2B2] text-[#D9383E] font-medium shadow-xs";
                    }

                    return (
                      <td
                        key={day.dayIndex}
                        className="p-1.5 border-l border-slate-200 align-middle"
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleSlot(day.dayIndex, shift.name)}
                          disabled={data?.isLocked || loading}
                          title={
                            data?.isLocked
                              ? "Đã hết hạn đăng ký"
                              : `${day.dayName} - Ca ${shift.name}: Bấm để đổi Rảnh/Bận`
                          }
                          className={`w-full py-2.5 px-1 rounded-lg border text-xs flex flex-col items-center justify-center gap-1 transition-all ${cellStyle} ${
                            data?.isLocked ? "cursor-not-allowed opacity-75" : "cursor-pointer"
                          }`}
                        >
                          {isAvail ? (
                            <>
                              <Check className="w-4 h-4 text-[#3F62C4]" />
                              <span>Rảnh</span>
                            </>
                          ) : isBusy ? (
                            <>
                              <X className="w-4 h-4 text-[#D9383E]" />
                              <span>Bận</span>
                            </>
                          ) : (
                            <span className="text-slate-400 font-normal">--</span>
                          )}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Ghi chú chân bảng */}
        <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100 gap-2">
          <span>
            💡 Bấm vào từng ô để chuyển đổi giữa <b>Rảnh</b> và <b>Bận</b>. Hãy bấm <b>Gửi đăng ký</b> sau khi chọn xong.
          </span>
          {data?.submittedAt && (
            <span>
              Lần gửi gần nhất: {new Date(data.submittedAt).toLocaleString("vi-VN")}
            </span>
          )}
        </div>
      </PageCard>
    </div>
  );
}
