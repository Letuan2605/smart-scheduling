/**
 * File: src/pages/employees/MySchedulePage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Xem lịch làm việc cá nhân (US13), chuyển đổi xem cả quán, nhận ca mở, theo dõi đồng nghiệp trực
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  Clock,
  CheckCircle2,
  ShieldCheck,
  ArrowLeftRight,
  CalendarClock,
  Info,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  getMySchedule,
  subscribeSchedule,
  addDays,
  toISO,
} from "../../services/scheduleService.js";
import {
  getTodayAttendanceStatus,
  staffCheckInToday,
  subscribeAttendance,
} from "../../services/attendanceService.js";
import { claimOpenShift } from "../../services/openShiftService.js";
import {
  PageCard,
  StatStrip,
  Toolbar,
  PeriodControl,
  roleLabel,
} from "../../components/PageKit.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";

const SHIFT_BORDER_COLOR = {
  morning: "border-l-[#3F62C4]",
  afternoon: "border-l-[#D97706]",
  evening: "border-l-[#6366F1]",
};

export default function MySchedulePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const employeeId = user?.employeeId || user?.id || "NV001";

  const [scope, setScope] = useState("mine"); // 'mine' | 'all'
  const [weekStart, setWeekStart] = useState("");
  const [scheduleData, setScheduleData] = useState(null);
  const [selectedShift, setSelectedShift] = useState(null);
  const [claimTarget, setClaimTarget] = useState(null);
  const [claimNote, setClaimNote] = useState("");
  const [claimLoading, setClaimLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const [todayStatus, setTodayStatus] = useState(() =>
    getTodayAttendanceStatus(employeeId)
  );

  const loadData = useCallback(
    async (targetWeek) => {
      try {
        const res = await getMySchedule({
          week_start: targetWeek,
          employeeId,
        });
        setScheduleData(res);
        setWeekStart(res.weekStart);
      } catch (err) {
        console.error("Lỗi tải lịch của tôi:", err);
      }
    },
    [employeeId]
  );

  useEffect(() => {
    loadData(weekStart);
    const unsubSched = subscribeSchedule(() => {
      loadData(weekStart);
    });
    const unsubAtt = subscribeAttendance(() => {
      setTodayStatus(getTodayAttendanceStatus(employeeId));
    });
    return () => {
      unsubSched?.();
      unsubAtt?.();
    };
  }, [loadData, weekStart, employeeId]);

  const handlePrev = () => {
    if (!weekStart) return;
    const [y, m, d] = weekStart.split("-").map(Number);
    const prev = addDays(new Date(y, m - 1, d), -7);
    loadData(toISO(prev));
  };

  const handleNext = () => {
    if (!weekStart) return;
    const [y, m, d] = weekStart.split("-").map(Number);
    const next = addDays(new Date(y, m - 1, d), 7);
    loadData(toISO(next));
  };

  const handleToday = () => {
    loadData("");
  };

  const handleQuickCheckIn = async (shiftName) => {
    try {
      const res = await staffCheckInToday({ employeeId, shiftName });
      if (res.ok) {
        setFeedback({ tone: "success", text: "Check-in ca hôm nay thành công!" });
        setTodayStatus(getTodayAttendanceStatus(employeeId));
      }
    } catch (err) {
      setFeedback({ tone: "error", text: err.message || "Lỗi khi check-in." });
    }
  };

  const handleConfirmClaim = async () => {
    if (!claimTarget) return;
    setClaimLoading(true);
    try {
      const res = await claimOpenShift(claimTarget.id, employeeId, claimNote);
      if (res.ok) {
        setFeedback({
          tone: "success",
          text: `Đã nhận thành công ca ${claimTarget.shiftName} ngày ${claimTarget.date}!`,
        });
        setClaimTarget(null);
        setClaimNote("");
        loadData(weekStart);
      }
    } catch (err) {
      setFeedback({ tone: "error", text: err.message || "Không thể nhận ca trực." });
    } finally {
      setClaimLoading(false);
    }
  };

  const todaySummary = scheduleData?.todaySummary || {};

  const statItems = useMemo(() => {
    const stats = scheduleData?.stats || {};
    return [
      {
        key: "hours",
        icon: <Clock className="w-5 h-5" />,
        color: "#3F62C4",
        label: "Tổng giờ tuần",
        value: `${stats.totalHours || 0}h`,
        note: `so với dự kiến ${stats.contractHours || 40}h`,
      },
      {
        key: "shifts",
        icon: <Calendar className="w-5 h-5" />,
        color: "#6366F1",
        label: "Số ca trực",
        value: `${stats.shiftCount || 0} ca`,
        note:
          stats.openShiftCount > 0
            ? `${stats.openShiftCount} ca mở cần người`
            : "Đầy đủ nhân sự",
      },
      {
        key: "next",
        icon: <CheckCircle2 className="w-5 h-5" />,
        color: "#10B981",
        label: "Ca tiếp theo",
        value: stats.nextShift?.label || "Không có ca",
        note: stats.nextShift?.sub || "Đã xong lịch tuần này",
      },
      {
        key: "status",
        icon: <ShieldCheck className="w-5 h-5" />,
        color: "#3F62C4",
        label: "Trạng thái lịch",
        value: stats.published ? "Đã công bố" : "Chưa công bố",
        dot: stats.published ? "#10B981" : "#94A3B8",
        note: "Chính thức",
      },
    ];
  }, [scheduleData?.stats]);

  return (
    <div className="space-y-4">
      {/* Thông báo thao tác */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-[14px] ${
            feedback.tone === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-semibold underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* KHUNG TRANG CHÍNH */}
      <PageCard
        title="Lịch của tôi"
        subtitle="Xem ca làm việc cá nhân và lịch trực của đồng nghiệp trong tuần."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Công tắc: Lịch của tôi | Cả quán */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[13px] font-medium">
              <button
                type="button"
                onClick={() => setScope("mine")}
                className={`rounded-md px-3 py-1.5 transition-all cursor-pointer ${
                  scope === "mine"
                    ? "bg-white font-semibold text-[#3F62C4] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Lịch của tôi
              </button>
              <button
                type="button"
                onClick={() => setScope("all")}
                className={`rounded-md px-3 py-1.5 transition-all cursor-pointer ${
                  scope === "all"
                    ? "bg-white font-semibold text-[#3F62C4] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Cả quán
              </button>
            </div>

            {/* Nút Xin đổi ca */}
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={<ArrowLeftRight className="w-4 h-4" />}
              onClick={() => navigate("/employees/shift-exchange")}
            >
              Xin đổi ca
            </Button>

            {/* Nút Đăng ký rảnh/bận tuần sau */}
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={<CalendarClock className="w-4 h-4" />}
              onClick={() => navigate("/employees/availability")}
            >
              Đăng ký rảnh/bận
            </Button>
          </div>
        }
        stats={<StatStrip items={statItems} />}
      >
        {/* THANH TUẦN (TOOLBAR) */}
        <Toolbar
          left={
            <PeriodControl
              label={scheduleData?.weekLabel || "Tuần hiện tại"}
              onPrev={handlePrev}
              onNext={handleNext}
              onToday={handleToday}
              todayLabel="Tuần hiện tại"
            />
          }
          right={
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-slate-600">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-3 w-3 rounded bg-[#3F62C4]" /> Ca của tôi
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" /> Đang diễn ra
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-3 w-3 rounded border border-slate-300 bg-slate-100" /> Đồng nghiệp
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="h-3 w-3 rounded border border-dashed border-rose-400 bg-rose-50" /> Ngày nghỉ
              </span>
            </div>
          }
        />

        {/* NỘI DUNG CHÍNH: 2 CỘT (DESKTOP) / XẾP CHỒNG (MOBILE) */}
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
          {/* CỘT PHẢI TRÊN MOBILE (HIỂN THỊ TẠI ĐẦU TRÊN MÀN HÌNH NHỎ) */}
          <div className="block xl:hidden space-y-4">
            <TodaySummaryCard
              todayStatus={todayStatus}
              todaySummary={todaySummary}
              onCheckIn={handleQuickCheckIn}
            />
          </div>

          {/* LƯỚI LỊCH CHÍNH (9 CỘT TRÊN DESKTOP) */}
          <div className="xl:col-span-9 space-y-3">
            {/* LƯỚI 7 CỘT DESKTOP */}
            <div className="hidden xl:block overflow-x-auto rounded-xl border border-slate-200 bg-white [scrollbar-width:thin]">
              <div className="grid grid-cols-7 divide-x divide-slate-200 min-w-[1190px]">
                {(scheduleData?.days || []).map((day) => {
                  const dayMyShifts = (scheduleData?.myShifts || []).filter(
                    (s) => s.date === day.dateIso
                  );
                  const dayCoworkers = (scheduleData?.allCoworkerShifts || []).filter(
                    (s) => s.date === day.dateIso
                  );
                  const dayOpen = (scheduleData?.openShifts || []).filter(
                    (os) => os.date === day.dateIso
                  );
                  const dayLeave = (scheduleData?.approvedLeaves || []).filter(
                    (l) => l.isoDate === day.dateIso
                  );
                  const hasNothing =
                    dayMyShifts.length === 0 &&
                    dayOpen.length === 0 &&
                    dayLeave.length === 0 &&
                    (!scope || scope === "mine" || dayCoworkers.length === 0);

                  return (
                    <div key={day.id} className="flex flex-col">
                      {/* Tiêu đề cột ngày */}
                      <div
                        className={`p-3 text-center transition-colors border-b ${
                          day.isToday
                            ? "bg-[#EEF2FB] border-b-2 border-b-[#3F62C4]"
                            : "bg-slate-50/70 border-b-slate-200"
                        }`}
                      >
                        <p
                          className={`text-[13px] font-semibold ${
                            day.dayIndex >= 5 ? "text-rose-600" : "text-slate-600"
                          }`}
                        >
                          {day.dayName}
                        </p>
                        <p className="text-[17px] font-bold text-slate-900 tabular-nums">
                          {day.dateVn}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center justify-center gap-1">
                          {day.isToday && (
                            <span className="rounded-full bg-[#3F62C4] px-2 py-0.5 text-[11px] font-bold text-white">
                              Hôm nay
                            </span>
                          )}
                          <span className="text-[12px] text-slate-500 font-medium">
                            {dayMyShifts.length} ca trực
                          </span>
                          {day.hasOpenShift && (
                            <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-900 border border-amber-200">
                              Cần {day.neededCount} người
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Các ca trong ngày */}
                      <div
                        className={`min-h-[420px] max-h-[640px] overflow-y-auto space-y-2.5 p-2.5 ${
                          day.isToday ? "bg-blue-50/20" : ""
                        }`}
                      >
                        {/* Ca của tôi */}
                        {dayMyShifts.map((shift) => (
                          <div
                            key={shift.id}
                            onClick={() => setSelectedShift(shift)}
                            className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm hover:shadow-md transition cursor-pointer text-left ${
                              SHIFT_BORDER_COLOR[shift.shiftCode] || "border-l-[#3F62C4]"
                            } border-l-4`}
                          >
                            <div className="flex items-center justify-between gap-1 pb-1">
                              <span className="text-[14px] font-bold text-slate-900">
                                Ca {shift.shiftName}
                              </span>
                              {shift.status === "ongoing" && (
                                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 animate-pulse">
                                  Đang làm
                                </span>
                              )}
                              {shift.status === "completed" && (
                                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                  Xong
                                </span>
                              )}
                              {shift.status === "upcoming" && (
                                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-[#3F62C4]">
                                  Sắp tới
                                </span>
                              )}
                            </div>
                            <p className="text-[15px] font-bold tabular-nums text-slate-900">
                              {shift.startTime} – {shift.endTime}
                            </p>
                            <p className="text-[13px] font-medium text-slate-700 pt-0.5">
                              {roleLabel(shift.roleTag || shift.role)}
                            </p>

                            {/* Đồng nghiệp cùng trực */}
                            {shift.coworkers && shift.coworkers.length > 0 && (
                              <div className="mt-2 border-t border-slate-100 pt-2">
                                <p className="text-[12px] font-medium text-slate-500 pb-1">
                                  Cùng trực ({shift.coworkers.length}):
                                </p>
                                <div className="flex items-center -space-x-1.5 overflow-hidden">
                                  {shift.coworkers.slice(0, 3).map((cw) => (
                                    <span
                                      key={cw.id}
                                      title={`${cw.name} (${roleLabel(cw.roleTag || cw.role)})`}
                                      className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white bg-[#EEF2FB] text-[10.5px] font-bold text-[#3F62C4] shadow-xs"
                                    >
                                      {cw.initials}
                                    </span>
                                  ))}
                                  {shift.coworkers.length > 3 && (
                                    <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white bg-slate-200 text-[10px] font-bold text-slate-700 shadow-xs">
                                      +{shift.coworkers.length - 3}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}

                        {/* Ca đồng nghiệp (khi bật Cả quán) */}
                        {scope === "all" &&
                          dayCoworkers.map((cw) => (
                            <div
                              key={cw.id}
                              className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 text-left opacity-85 transition hover:opacity-100"
                            >
                              <p className="text-[12px] font-medium text-slate-500">
                                [Ca {cw.shiftName}] {cw.startTime}–{cw.endTime}
                              </p>
                              <p className="truncate text-[13.5px] font-bold text-slate-800" title={cw.employeeName}>
                                {cw.employeeName}
                              </p>
                              <p className="text-[12px] text-slate-500">
                                {roleLabel(cw.roleTag || cw.role)}
                              </p>
                            </div>
                          ))}

                        {/* Thẻ Ngày nghỉ đã duyệt */}
                        {dayLeave.map((l) => (
                          <div
                            key={l.id}
                            className="rounded-xl border border-dashed border-rose-300 bg-rose-50/60 p-2.5 text-left"
                          >
                            <p className="text-[13px] font-bold text-rose-800">
                              Ngày nghỉ của bạn
                            </p>
                            <p className="text-[12px] text-rose-600 font-medium pt-0.5">
                              Đã đăng ký nghỉ ca {l.shiftName}
                            </p>
                          </div>
                        ))}

                        {/* Thẻ Ca trống (Open Shift) */}
                        {dayOpen.map((os) => (
                          <div
                            key={os.id}
                            className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-2.5 text-left space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-[13px] font-bold text-amber-900">
                                Ca trống cần {os.needed || 1} người
                              </span>
                            </div>
                            <p className="text-[13px] font-semibold text-amber-800">
                              {os.startTime}–{os.endTime} • Ca {os.shiftName}
                            </p>
                            {os.bonus > 0 && (
                              <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[11.5px] font-bold text-emerald-800">
                                +{os.bonus.toLocaleString("vi-VN")}đ
                              </span>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="w-full mt-1 border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
                              onClick={() => setClaimTarget(os)}
                            >
                              Nhận ca này
                            </Button>
                          </div>
                        ))}

                        {/* Ô trống (Nghỉ) */}
                        {hasNothing && (
                          <div className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-[13px] font-medium text-slate-400">
                            Nghỉ
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* DANH SÁCH DỌC TRÊN MOBILE (< xl) */}
            <div className="block xl:hidden space-y-3">
              {(scheduleData?.days || []).map((day) => {
                const dayMyShifts = (scheduleData?.myShifts || []).filter(
                  (s) => s.date === day.dateIso
                );
                const dayCoworkers = (scheduleData?.allCoworkerShifts || []).filter(
                  (s) => s.date === day.dateIso
                );
                const dayOpen = (scheduleData?.openShifts || []).filter(
                  (os) => os.date === day.dateIso
                );
                const dayLeave = (scheduleData?.approvedLeaves || []).filter(
                  (l) => l.isoDate === day.dateIso
                );
                const hasNothing =
                  dayMyShifts.length === 0 &&
                  dayOpen.length === 0 &&
                  dayLeave.length === 0 &&
                  (!scope || scope === "mine" || dayCoworkers.length === 0);

                return (
                  <div
                    key={day.id}
                    className={`rounded-2xl border p-4 space-y-3 ${
                      day.isToday
                        ? "border-[#3F62C4] bg-blue-50/20 shadow-sm"
                        : "border-slate-200 bg-white"
                    }`}
                  >
                    {/* Đầu ngày trên mobile */}
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[15px] font-bold text-slate-900">
                          {day.dayName}, {day.dateVn}
                        </span>
                        {day.isToday && (
                          <span className="rounded-full bg-[#3F62C4] px-2 py-0.5 text-[11px] font-bold text-white">
                            Hôm nay
                          </span>
                        )}
                      </div>
                      <span className="text-[12.5px] text-slate-500 font-medium">
                        {dayMyShifts.length} ca trực
                      </span>
                    </div>

                    {/* Danh sách ca */}
                    <div className="space-y-2.5">
                      {dayMyShifts.map((shift) => (
                        <div
                          key={shift.id}
                          onClick={() => setSelectedShift(shift)}
                          className={`rounded-xl border border-slate-200 bg-white p-3 shadow-xs text-left ${
                            SHIFT_BORDER_COLOR[shift.shiftCode] || "border-l-[#3F62C4]"
                          } border-l-4`}
                        >
                          <div className="flex items-center justify-between pb-1">
                            <span className="text-[14px] font-bold text-slate-900">
                              Ca {shift.shiftName}
                            </span>
                            {shift.status === "ongoing" && (
                              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800 animate-pulse">
                                Đang làm
                              </span>
                            )}
                            {shift.status === "completed" && (
                              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                                Xong
                              </span>
                            )}
                          </div>
                          <p className="text-[15px] font-bold text-slate-900">
                            {shift.startTime} – {shift.endTime}
                          </p>
                          <p className="text-[13px] font-medium text-slate-600">
                            {roleLabel(shift.roleTag || shift.role)}
                          </p>
                        </div>
                      ))}

                      {dayOpen.map((os) => (
                        <div
                          key={os.id}
                          className="rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-3 space-y-2 text-left"
                        >
                          <p className="text-[13.5px] font-bold text-amber-900">
                            Ca trống cần {os.needed || 1} người: Ca {os.shiftName} ({os.startTime}–{os.endTime})
                          </p>
                          {os.bonus > 0 && (
                            <span className="inline-block rounded bg-emerald-100 px-2 py-0.5 text-[12px] font-bold text-emerald-800">
                              Thưởng: +{os.bonus.toLocaleString("vi-VN")}đ
                            </span>
                          )}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="w-full border-amber-300 bg-white text-amber-900"
                            onClick={() => setClaimTarget(os)}
                          >
                            Nhận ca này
                          </Button>
                        </div>
                      ))}

                      {dayLeave.map((l) => (
                        <div
                          key={l.id}
                          className="rounded-xl border border-dashed border-rose-300 bg-rose-50/60 p-3 text-left"
                        >
                          <p className="text-[13px] font-bold text-rose-800">
                            Ngày nghỉ của bạn - Đã duyệt nghỉ ca {l.shiftName}
                          </p>
                        </div>
                      ))}

                      {hasNothing && (
                        <p className="text-center text-[13px] text-slate-400 py-2 italic">
                          Không có ca làm việc
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CHÂN LƯỚI: GHI QUY TẮC BẮT BUỘC (MỤC 7) */}
            <div className="flex items-center gap-2 pt-2 text-[13px] italic text-slate-500">
              <Info className="h-4 w-4 shrink-0 text-slate-400" />
              <span>
                Mọi thay đổi sau khi chốt lịch phải được Quản lý duyệt qua Đổi ca hoặc Báo nghỉ.
              </span>
            </div>
          </div>

          {/* CỘT PHẢI TRÊN DESKTOP (3 CỘT TRÊN MÀN HÌNH RỘNG xl:block) */}
          <div className="hidden xl:block xl:col-span-3 space-y-4">
            <TodaySummaryCard
              todayStatus={todayStatus}
              todaySummary={todaySummary}
              onCheckIn={handleQuickCheckIn}
            />
          </div>
        </div>
      </PageCard>

      {/* MODAL CHI TIẾT CA LÀM VIỆC */}
      <Modal
        open={!!selectedShift}
        onClose={() => setSelectedShift(null)}
        title="Chi tiết ca làm việc"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedShift(null);
                navigate("/employees/shift-exchange");
              }}
            >
              Xin đổi ca
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSelectedShift(null);
                navigate("/employees/leave");
              }}
            >
              Báo nghỉ
            </Button>
            <Button type="button" variant="primary" onClick={() => setSelectedShift(null)}>
              Đóng
            </Button>
          </div>
        }
      >
        {selectedShift && (
          <div className="space-y-4 text-left">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 space-y-1.5">
              <p className="text-[16px] font-bold text-slate-900">
                Ca {selectedShift.shiftName} ({selectedShift.startTime} – {selectedShift.endTime})
              </p>
              <p className="text-[13.5px] text-slate-600">
                Ngày: <span className="font-semibold text-slate-800">{selectedShift.dayName}, {selectedShift.dateVn}</span>
              </p>
              <p className="text-[13.5px] text-slate-600">
                Vai trò của bạn: <span className="font-semibold text-slate-800">{roleLabel(selectedShift.roleTag || selectedShift.role)}</span>
              </p>
            </div>

            <div>
              <p className="text-[14px] font-bold text-slate-900 pb-2">
                Đồng nghiệp cùng ca ({selectedShift.coworkers?.length || 0})
              </p>
              {selectedShift.coworkers && selectedShift.coworkers.length > 0 ? (
                <div className="space-y-2">
                  {selectedShift.coworkers.map((cw) => (
                    <div
                      key={cw.id}
                      className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 p-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 place-items-center rounded-full bg-[#3F62C4] text-[11px] font-bold text-white">
                          {cw.initials}
                        </span>
                        <div>
                          <p className="text-[13.5px] font-semibold text-slate-900">{cw.name}</p>
                          <p className="text-[12px] text-slate-500">{roleLabel(cw.roleTag || cw.role)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[13px] text-slate-500 italic">Không có đồng nghiệp cùng trực trong ca này.</p>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* MODAL NHẬN CA TRỰC MỞ (OPEN SHIFT) */}
      <Modal
        open={!!claimTarget}
        onClose={() => setClaimTarget(null)}
        title="Nhận ca trực mở (Open Shift)"
        footer={
          <div className="flex items-center justify-end gap-2.5">
            <Button type="button" variant="ghost" onClick={() => setClaimTarget(null)}>
              Hủy
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={claimLoading}
              onClick={handleConfirmClaim}
            >
              Xác nhận nhận ca
            </Button>
          </div>
        }
      >
        {claimTarget && (
          <div className="space-y-4 text-left">
            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 space-y-1.5">
              <p className="text-[16px] font-bold text-amber-900">
                Ca {claimTarget.shiftName} ({claimTarget.startTime} – {claimTarget.endTime})
              </p>
              <p className="text-[13.5px] text-amber-800">
                Ngày trực: <span className="font-semibold">{claimTarget.date}</span>
              </p>
              {claimTarget.bonus > 0 && (
                <p className="text-[13.5px] font-bold text-emerald-700">
                  Thưởng thêm: +{claimTarget.bonus.toLocaleString("vi-VN")}đ
                </p>
              )}
            </div>

            <div>
              <label className="block text-[13px] font-semibold text-slate-700 pb-1">
                Ghi chú khi nhận ca (tùy chọn):
              </label>
              <input
                type="text"
                value={claimNote}
                onChange={(e) => setClaimNote(e.target.value)}
                placeholder="Vd: Em có thể trực thay bạn..."
                className="w-full rounded-lg border border-slate-200 p-2.5 text-[13.5px] outline-none focus:border-[#3F62C4] focus:ring-1 focus:ring-[#3F62C4]"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

/** Thẻ tóm tắt Ca hôm nay & Đồng nghiệp trực hôm nay (Cột phải) */
function TodaySummaryCard({ todayStatus, todaySummary, onCheckIn }) {
  return (
    <div className="space-y-4 text-left">
      {/* 1. Ca hôm nay */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <p className="text-[15px] font-bold text-slate-900">Ca hôm nay</p>
          <Clock className="w-4 h-4 text-slate-400" />
        </div>

        {todaySummary?.todayShift ? (
          <div className="space-y-2">
            <p className="text-[16px] font-bold text-slate-900">
              Ca {todaySummary.todayShift.shiftName} • {todaySummary.todayShift.startTime}–{todaySummary.todayShift.endTime}
            </p>
            <p className="text-[13.5px] font-medium text-slate-700">
              Vai trò: {roleLabel(todaySummary.todayShift.roleTag || todaySummary.todayShift.role)}
            </p>

            {todayStatus?.isCheckedIn ? (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-[13px] font-semibold text-emerald-800">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Đã check-in lúc {todayStatus.checkInTime}</span>
              </div>
            ) : todayStatus?.canCheckIn ? (
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => onCheckIn(todaySummary.todayShift.shiftName)}
              >
                Check-in ngay
              </Button>
            ) : (
              <p className="text-[12.5px] text-slate-500 italic">
                {todayStatus?.label || "Chưa đến giờ check-in"}
              </p>
            )}
          </div>
        ) : (
          <p className="text-[13px] text-slate-500 py-2 leading-relaxed">
            Hôm nay bạn không có lịch trực. Hãy nghỉ ngơi lấy lại năng lượng!
          </p>
        )}
      </div>

      {/* 2. Đồng nghiệp đang trực hôm nay */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <p className="text-[15px] font-bold text-slate-900">Đồng nghiệp hôm nay</p>
          <span className="rounded-full bg-[#EEF2FB] px-2 py-0.5 text-[11px] font-bold text-[#3F62C4]">
            {todaySummary?.onDutyCount || 0}/{todaySummary?.totalTodayCount || 0} đang trực
          </span>
        </div>

        {todaySummary?.todayCoworkers && todaySummary.todayCoworkers.length > 0 ? (
          <div className="space-y-2 max-h-[360px] overflow-y-auto pr-0.5 [scrollbar-width:thin]">
            {todaySummary.todayCoworkers.map((cw, idx) => (
              <div
                key={`${cw.id}_${idx}`}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 transition hover:bg-slate-50"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#3F62C4] text-[11px] font-bold text-white shadow-xs">
                    {cw.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-slate-900">
                      {cw.name} {cw.isMe && <span className="text-[11px] text-[#3F62C4] font-normal">(Tôi)</span>}
                    </p>
                    <p className="truncate text-[12px] text-slate-500">
                      {cw.shiftName} ({cw.shiftTime})
                    </p>
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <span className="inline-block text-[11px] font-medium text-slate-600 bg-white border border-slate-200 px-1.5 py-0.5 rounded">
                    {roleLabel(cw.roleTag || cw.role)}
                  </span>
                  <div className="flex items-center justify-end gap-1 pt-1 text-[11px]">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        cw.status === "on_duty"
                          ? "bg-emerald-500 animate-pulse"
                          : cw.status === "completed"
                            ? "bg-blue-400"
                            : "bg-slate-300"
                      }`}
                    />
                    <span
                      className={
                        cw.status === "on_duty"
                          ? "font-semibold text-emerald-700"
                          : cw.status === "completed"
                            ? "text-blue-600"
                            : "text-slate-500"
                      }
                    >
                      {cw.status === "on_duty"
                        ? "Đang trực"
                        : cw.status === "completed"
                          ? "Đã xong"
                          : "Chưa đến"}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[13px] text-slate-500 py-2 italic text-center">
            Hôm nay chưa có lịch trực nào.
          </p>
        )}
      </div>
    </div>
  );
}
