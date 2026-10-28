/**
 * File: src/pages/employees/MySchedulePage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Xem lịch làm việc cá nhân dạng khung giờ trực quan (US13)
 * Tuân thủ US13 & US03: Staff chỉ xem ca của chính mình, chỉ lịch Official
 */

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import interactionPlugin from "@fullcalendar/interaction";
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  ShieldCheck,
  ArrowLeftRight,
  CalendarClock,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  getMySchedule,
  subscribeSchedule,
  mondayOf,
  toISO,
} from "../../services/scheduleService.js";
import {
  getTodayAttendanceStatus,
  staffCheckInToday,
  subscribeAttendance,
} from "../../services/attendanceService.js";
import {
  PageCard,
  StatStrip,
  PeriodControl,
  roleLabel,
} from "../../components/PageKit.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";

const VI_LOCALE = {
  code: "vi",
  week: { dow: 1, doy: 4 }, // Tuần bắt đầu từ Thứ 2
  buttonText: {
    prev: "Trước",
    next: "Sau",
    today: "Hôm nay",
    month: "Tháng",
    week: "Tuần",
    day: "Ngày",
    list: "Danh sách",
  },
  weekText: "Tuần",
  allDayText: "Nghỉ phép",
  noEventsText: "Bạn không có ca làm việc trong khoảng thời gian này",
};

export default function MySchedulePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const calendarRef = useRef(null);

  const employeeId = user?.employeeId || user?.id || "NV001";
  const [viewMode, setViewMode] = useState("week"); // 'day' | 'week' | 'month'
  const [periodLabel, setPeriodLabel] = useState("");
  const [scheduleData, setScheduleData] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [isMobile, setIsMobile] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);

  const [todayStatus, setTodayStatus] = useState(() =>
    getTodayAttendanceStatus(employeeId)
  );

  // Phát hiện màn hình điện thoại
  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const loadData = useCallback(
    async (targetWeek) => {
      try {
        const res = await getMySchedule({
          week_start: targetWeek,
          employeeId,
          currentUserId: employeeId,
        });
        setScheduleData(res);
      } catch (err) {
        console.error("Lỗi tải lịch của tôi:", err);
      }
    },
    [employeeId]
  );

  useEffect(() => {
    const unsubSched = subscribeSchedule(() => {
      const api = calendarRef.current?.getApi();
      if (api) {
        const start = api.view.currentStart;
        loadData(toISO(mondayOf(start)));
      } else {
        loadData("");
      }
    });
    const unsubAtt = subscribeAttendance(() => {
      setTodayStatus(getTodayAttendanceStatus(employeeId));
    });
    return () => {
      unsubSched?.();
      unsubAtt?.();
    };
  }, [loadData, employeeId]);

  // Điều hướng lịch FullCalendar
  const handlePrev = () => {
    const api = calendarRef.current?.getApi();
    if (api) {
      api.prev();
      updateDates(api);
    }
  };

  const handleNext = () => {
    const api = calendarRef.current?.getApi();
    if (api) {
      api.next();
      updateDates(api);
    }
  };

  const handleToday = () => {
    const api = calendarRef.current?.getApi();
    if (api) {
      api.today();
      updateDates(api);
    }
  };

  const updateDates = (api) => {
    const view = api.view;
    setPeriodLabel(view.title);
    const start = view.currentStart;
    loadData(toISO(mondayOf(start)));
  };

  const handleDatesSet = (dateInfo) => {
    setPeriodLabel(dateInfo.view.title);
    const start = dateInfo.view.currentStart;
    loadData(toISO(mondayOf(start)));
  };

  // Đổi chế độ xem Ngày / Tuần / Tháng
  const handleViewChange = (mode) => {
    setViewMode(mode);
    const api = calendarRef.current?.getApi();
    if (!api) return;

    if (mode === "day") {
      api.changeView(isMobile ? "timeGridDay" : "timeGridDay");
    } else if (mode === "week") {
      api.changeView(isMobile ? "listWeek" : "timeGridWeek");
    } else if (mode === "month") {
      api.changeView("dayGridMonth");
    }
  };

  const handleQuickCheckIn = async (shiftName) => {
    try {
      const res = await staffCheckInToday({ employeeId, shiftName });
      if (res.ok) {
        setFeedback({ tone: "success", text: "Check-in thành công!" });
        setTodayStatus(getTodayAttendanceStatus(employeeId));
      }
    } catch (err) {
      setFeedback({ tone: "error", text: err.message || "Lỗi khi check-in." });
    }
  };

  const handleEventClick = (info) => {
    const props = info.event.extendedProps || {};
    setSelectedEvent({
      id: info.event.id,
      title: info.event.title,
      isLeave: props.isLeave || false,
      ...props,
    });
  };

  const todayShift = scheduleData?.todayShift || null;

  // Dải thống kê 4 ô chuẩn Manager (không có thu nhập ước tính)
  const statItems = useMemo(() => {
    const s = scheduleData?.stats || {};
    return [
      {
        key: "shifts",
        icon: <CalendarIcon className="w-5 h-5" />,
        color: "#6366F1",
        label: "Số ca tuần này",
        value: `${s.shiftCount || 0} ca`,
        note: s.shiftCount > 0 ? "Theo lịch chính thức" : "Không có ca",
      },
      {
        key: "hours",
        icon: <Clock className="w-5 h-5" />,
        color: "#3F62C4",
        label: "Tổng giờ dự kiến",
        value: `${s.totalHours || 0}h`,
        note: `Định mức ${s.contractHours || 40}h`,
      },
      {
        key: "next",
        icon: <CheckCircle2 className="w-5 h-5" />,
        color: "#10B981",
        label: "Ca tiếp theo",
        value: s.nextShift?.label || "Không có ca",
        note: s.nextShift?.sub || "Đã xong lịch tuần này",
      },
      {
        key: "status",
        icon: <ShieldCheck className="w-5 h-5" />,
        color: "#3F62C4",
        label: "Trạng thái lịch",
        value: s.published ? "Đã công bố" : "Chưa công bố",
        dot: s.published ? "#10B981" : "#94A3B8",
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
            className="text-xs font-semibold underline cursor-pointer"
          >
            Đóng
          </button>
        </div>
      )}

      {/* Cảnh báo khi tuần chưa được công bố */}
      {scheduleData && scheduleData.published === false && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] font-medium text-amber-900"
        >
          <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
          <span>Lịch tuần này chưa được công bố. Vui lòng quay lại sau khi Quản lý ban hành chính thức.</span>
        </div>
      )}

      {/* KHUNG TRANG CHÍNH (PAGECARD DUY NHẤT) */}
      <PageCard
        title="Lịch của tôi"
        subtitle="Xem ca làm việc của bạn dạng khung giờ trực quan theo trục thời gian thực."
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Bộ chọn kỳ & nút điều hướng */}
            <PeriodControl
              label={periodLabel || scheduleData?.weekLabel || "Tuần hiện tại"}
              onPrev={handlePrev}
              onNext={handleNext}
              onToday={handleToday}
              todayLabel="Hôm nay"
            />

            {/* Công tắc Ngày | Tuần | Tháng */}
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-[13px] font-medium">
              <button
                type="button"
                onClick={() => handleViewChange("day")}
                className={`rounded-md px-3 py-1.5 transition-all cursor-pointer ${
                  viewMode === "day"
                    ? "bg-white font-semibold text-[#3F62C4] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Ngày
              </button>
              <button
                type="button"
                onClick={() => handleViewChange("week")}
                className={`rounded-md px-3 py-1.5 transition-all cursor-pointer ${
                  viewMode === "week"
                    ? "bg-white font-semibold text-[#3F62C4] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tuần
              </button>
              <button
                type="button"
                onClick={() => handleViewChange("month")}
                className={`rounded-md px-3 py-1.5 transition-all cursor-pointer ${
                  viewMode === "month"
                    ? "bg-white font-semibold text-[#3F62C4] shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Tháng
              </button>
            </div>

            {/* Nút Yêu cầu đổi ca */}
            <Button
              type="button"
              variant="outline"
              size="md"
              icon={<ArrowLeftRight className="w-4 h-4" />}
              onClick={() => navigate("/employees/shift-exchange")}
            >
              Yêu cầu đổi ca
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
        <div className="space-y-4 pt-3">
          {/* THẺ CA HÔM NAY CỦA CHÍNH MÌNH */}
          {todayShift ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#EEF2FB] text-[#3F62C4]">
                  <Clock className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-[12.5px] font-semibold uppercase tracking-wider text-slate-500">
                    Ca hôm nay của bạn
                  </p>
                  <p className="text-[16px] font-bold text-slate-900">
                    Ca {todayShift.shiftName} • {todayShift.startTime} – {todayShift.endTime}
                    <span className="ml-2 text-[13.5px] font-medium text-slate-600">
                      ({roleLabel(todayShift.roleTag || todayShift.role)})
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {todayStatus?.isCheckedIn ? (
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[13px] font-semibold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    Đã check-in lúc {todayStatus.checkInTime}
                  </span>
                ) : todayStatus?.canCheckIn ? (
                  <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={() => handleQuickCheckIn(todayShift.shiftName)}
                  >
                    Check-in ngay
                  </Button>
                ) : (
                  <span className="text-[13px] text-slate-500 italic">
                    {todayStatus?.label || "Chưa đến giờ check-in"}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 text-[13.5px] text-slate-600 shadow-xs">
              <span className="h-2 w-2 rounded-full bg-slate-300 shrink-0" />
              <span>Hôm nay bạn không có ca làm việc. Hãy nghỉ ngơi lấy lại năng lượng!</span>
            </div>
          )}

          {/* KHUNG LỊCH FULLCALENDAR TRỤC GIỜ DỌC */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs p-3">
            <div className="staff-calendar h-[70vh] min-h-[560px]">
              <FullCalendar
                ref={calendarRef}
                plugins={[timeGridPlugin, dayGridPlugin, listPlugin, interactionPlugin]}
                initialView={isMobile ? "timeGridDay" : "timeGridWeek"}
                headerToolbar={false}
                locales={[VI_LOCALE]}
                locale="vi"
                firstDay={1}
                nowIndicator={true}
                allDaySlot={true}
                allDayText="Nghỉ phép"
                slotMinTime="06:00:00"
                slotMaxTime="23:00:00"
                slotDuration="01:00:00"
                scrollTime="06:00:00"
                expandRows={true}
                stickyHeaderDates={true}
                events={scheduleData?.calendarEvents || []}
                datesSet={handleDatesSet}
                eventClick={handleEventClick}
                eventContent={renderEventContent}
                height="100%"
              />
            </div>
          </div>

          {/* CHÚ GIẢI LỊCH */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px] text-slate-500">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-3 w-3 rounded bg-[#3F62C4]" /> Ca Sáng (06:00 – 12:00)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-3 w-3 rounded bg-[#D97706]" /> Ca Chiều (12:00 – 17:00)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className="h-3 w-3 rounded bg-[#6366F1]" /> Ca Tối (17:00 – 22:00)
              </span>
              <span className="flex items-center gap-1.5 font-medium text-rose-700">
                <span className="h-3 w-3 rounded border border-rose-300 bg-rose-100" /> Ngày nghỉ phép
              </span>
            </div>
            <span className="italic">
              * Mọi thay đổi sau khi chốt lịch phải được Quản lý duyệt qua Đổi ca hoặc Báo nghỉ.
            </span>
          </div>
        </div>
      </PageCard>

      {/* MODAL CHI TIẾT CA LÀM VIỆC */}
      <Modal
        open={!!selectedEvent}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.isLeave ? "Chi tiết ngày nghỉ phép" : "Chi tiết ca làm việc"}
        footer={
          <div className="flex items-center justify-end gap-2.5">
            {!selectedEvent?.isLeave && selectedEvent?.status !== "completed" && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedEvent(null);
                    navigate("/employees/shift-exchange");
                  }}
                >
                  Yêu cầu đổi ca
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedEvent(null);
                    navigate("/employees/leave");
                  }}
                >
                  Xin nghỉ
                </Button>
              </>
            )}
            <Button type="button" variant="primary" onClick={() => setSelectedEvent(null)}>
              Đóng
            </Button>
          </div>
        }
      >
        {selectedEvent && (
          <div className="space-y-4 text-left">
            {selectedEvent.isLeave ? (
              <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 space-y-2">
                <p className="text-[16px] font-bold text-rose-900">
                  🏖️ {selectedEvent.title}
                </p>
                <p className="text-[13.5px] text-rose-800">
                  Ngày nghỉ: <span className="font-semibold">{selectedEvent.isoDate || selectedEvent.date}</span>
                </p>
                <p className="text-[13.5px] text-rose-800">
                  Loại nghỉ: <span className="font-semibold">{selectedEvent.leaveTypeName || "Nghỉ phép cá nhân"}</span>
                </p>
                {selectedEvent.reason && (
                  <p className="text-[13px] text-rose-700 italic">
                    Lý do: {selectedEvent.reason}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5">
                  <p className="text-[17px] font-bold text-slate-900">
                    Ca {selectedEvent.shiftName} ({selectedEvent.startTime} – {selectedEvent.endTime})
                  </p>
                  <p className="text-[14px] text-slate-700">
                    Ngày trực: <span className="font-semibold text-slate-900">{selectedEvent.dayName}, {selectedEvent.dateVn || selectedEvent.date}</span>
                  </p>
                  <p className="text-[14px] text-slate-700">
                    Vai trò của bạn: <span className="font-semibold text-slate-900">{roleLabel(selectedEvent.roleTag || selectedEvent.role)}</span>
                  </p>
                  <p className="text-[14px] text-slate-700">
                    Trạng thái ca:{" "}
                    <span
                      className={`font-semibold ${
                        selectedEvent.status === "ongoing"
                          ? "text-emerald-700"
                          : selectedEvent.status === "completed"
                            ? "text-slate-600"
                            : "text-[#3F62C4]"
                      }`}
                    >
                      {selectedEvent.status === "ongoing"
                        ? "Đang diễn ra"
                        : selectedEvent.status === "completed"
                          ? "Đã hoàn thành"
                          : "Sắp tới"}
                    </span>
                  </p>
                </div>

                {selectedEvent.status !== "completed" && (
                  <p className="text-[13px] text-slate-500 italic">
                    Nếu bạn bận hoặc muốn đổi ca cho đồng nghiệp, vui lòng bấm nút "Yêu cầu đổi ca" hoặc "Xin nghỉ" bên dưới để gửi đơn lên Quản lý.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* FULLCALENDAR TOKEN OVERRIDE STYLES */}
      <style>{`
        .staff-calendar {
          font-family: inherit !important;
        }
        .staff-calendar * {
          font-family: inherit !important;
        }
        .staff-calendar .fc-theme-standard td,
        .staff-calendar .fc-theme-standard th {
          border-color: #E2E8F0 !important;
        }
        .staff-calendar .fc-day-today {
          background-color: #EEF2FB !important;
        }
        .staff-calendar .fc-timegrid-slot {
          height: 50px !important;
        }
        .staff-calendar .fc-timegrid-slot-label-cushion {
          font-size: 13px !important;
          font-weight: 500 !important;
          color: #64748B !important;
        }
        .staff-calendar .fc-col-header-cell-cushion {
          font-size: 14px !important;
          font-weight: 600 !important;
          color: #0F172A !important;
          padding: 8px 0 !important;
        }
        .staff-calendar .fc-timegrid-now-indicator-line {
          border-color: #EF4444 !important;
          border-width: 2px !important;
        }
        .staff-calendar .fc-timegrid-now-indicator-arrow {
          border-color: #EF4444 !important;
        }
        .staff-calendar .fc-event {
          border-radius: 8px !important;
          border: none !important;
          box-shadow: 0 1px 3px rgba(63, 98, 196, 0.15) !important;
          cursor: pointer !important;
          transition: transform 0.12s ease, box-shadow 0.12s ease !important;
          overflow: hidden !important;
        }
        .staff-calendar .fc-event:hover {
          transform: translateY(-1px) !important;
          box-shadow: 0 4px 12px rgba(63, 98, 196, 0.28) !important;
        }
        .staff-calendar .fc-event-main {
          padding: 0 !important;
          height: 100% !important;
        }
      `}</style>
    </div>
  );
}

/**
 * Hàm hiển thị nội dung từng khối Event trên FullCalendar
 */
function renderEventContent(eventInfo) {
  const props = eventInfo.event.extendedProps || {};
  if (props.isLeave) {
    return (
      <div className="flex h-full w-full items-center gap-1.5 rounded-lg bg-rose-100 border border-rose-300 px-2 py-1 text-rose-800">
        <span className="text-[13px]">🏖️</span>
        <span className="truncate text-[12.5px] font-bold">
          {eventInfo.event.title}
        </span>
      </div>
    );
  }

  const isOngoing = props.status === "ongoing";
  const isCompleted = props.status === "completed";
  const bg =
    eventInfo.event.backgroundColor ||
    (props.shiftCode === "afternoon"
      ? "#D97706"
      : props.shiftCode === "evening"
        ? "#6366F1"
        : "#3F62C4");

  return (
    <div
      style={{ backgroundColor: bg }}
      className={`flex h-full w-full flex-col justify-between overflow-hidden rounded-lg p-2 text-left leading-tight ${
        isCompleted ? "opacity-80" : ""
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-1 pb-0.5">
          <span className="truncate text-[13.5px] font-bold text-white">
            Ca {props.shiftName}
          </span>
          {isOngoing && (
            <span className="shrink-0 rounded-full bg-emerald-400 px-1.5 py-0.2 text-[10px] font-black text-slate-900 animate-pulse">
              Đang làm
            </span>
          )}
          {isCompleted && (
            <span className="shrink-0 rounded-full bg-white/25 px-1.5 py-0.2 text-[10px] font-semibold text-white">
              ✓ Đã làm
            </span>
          )}
        </div>
        <p className="text-[15px] font-bold tabular-nums text-white">
          {props.startTime} – {props.endTime}
        </p>
        <p className="truncate text-[13px] font-medium text-white/90 pt-0.5">
          {roleLabel(props.roleTag || props.role)}
        </p>
      </div>

      <div className="mt-1 flex flex-wrap gap-1">
        {props.hasExchangePending && (
          <span className="rounded bg-amber-500/90 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
            Đang chờ đổi ca
          </span>
        )}
        {props.hasLeavePending && (
          <span className="rounded bg-rose-500/90 px-1.5 py-0.5 text-[10.5px] font-semibold text-white">
            Đang chờ duyệt nghỉ
          </span>
        )}
      </div>
    </div>
  );
}
