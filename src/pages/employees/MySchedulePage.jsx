import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  LoaderCircle,
  RefreshCw,
  X,
} from "lucide-react";
import { getMySchedule } from "../../services/scheduleService";

const WEEKDAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseLocalDate(value) {
  const text = String(value).slice(0, 10);
  const [year, month, day] = text.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function mondayOf(value = new Date()) {
  const date = value instanceof Date ? new Date(value) : parseLocalDate(value);
  date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
  date.setHours(0, 0, 0, 0);
  return date;
}

function currentWeekStart() {
  return toIsoDate(mondayOf());
}

function shiftWeek(weekStart, amount) {
  const date = parseLocalDate(weekStart);
  date.setDate(date.getDate() + amount * 7);
  return toIsoDate(date);
}

function getDays(weekStart) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = parseLocalDate(weekStart);
    date.setDate(date.getDate() + index);
    return {
      date,
      iso: toIsoDate(date),
      weekday: WEEKDAYS[date.getDay()],
      shortDay: date.getDay() === 0 ? "CN" : `T${date.getDay() + 1}`,
      shortDate: `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
    };
  });
}

function formatWeek(weekStart) {
  const days = getDays(weekStart);
  const format = (date) => `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
  return `${format(days[0].date)} – ${format(days[6].date)}`;
}

function getTimeText(value) {
  if (!value) return "--:--";
  const match = String(value).match(/(?:T|\s)?(\d{2}:\d{2})/);
  if (match) return match[1];
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function makeDateTime(date, time) {
  if (!date) return null;
  if (String(date).includes("T") && !time) {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  const [hour = 0, minute = 0] = String(time || "00:00").slice(0, 5).split(":").map(Number);
  const result = parseLocalDate(date);
  result.setHours(hour, minute, 0, 0);
  return result;
}

function getShiftStatus(rawStatus, startsAt, endsAt) {
  const status = String(rawStatus ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  const waiting = status.includes("pending") || status.includes("waiting") || status.includes("đang_chờ");
  if (["pending_exchange", "waiting_exchange", "exchange_pending", "pending_swap"].includes(status) || (waiting && (status.includes("đổi_ca") || status.includes("exchange")))) return "pending_exchange";
  if (["pending_leave", "leave_pending", "pending_leave_approval"].includes(status) || (waiting && (status.includes("duyệt_nghỉ") || status.includes("leave")))) return "pending_leave";
  if (["completed", "done", "finished", "worked"].includes(status)) return "completed";

  const now = new Date();
  if (startsAt && endsAt && now >= startsAt && now <= endsAt) return "in_progress";
  if (startsAt && startsAt > now) return "upcoming";
  return "completed";
}

function getStatusLabel(status) {
  if (status === "pending_exchange") return "Đang chờ đổi ca";
  if (status === "pending_leave") return "Đang chờ duyệt nghỉ";
  if (status === "completed") return "Đã làm";
  if (status === "in_progress") return "Đang làm";
  return "Sắp tới";
}

function getStatusClass(status) {
  if (status === "pending_exchange") return "bg-amber-50 text-amber-700";
  if (status === "pending_leave") return "bg-violet-50 text-violet-700";
  if (status === "completed") return "bg-slate-100 text-slate-600";
  if (status === "in_progress") return "bg-emerald-50 text-emerald-700";
  return "bg-blue-50 text-blue-700";
}

function shiftName(value, startTime) {
  const name = String(value ?? "").trim();
  const normalized = name.toLowerCase();
  if (["morning", "morning shift", "ca sang", "ca sáng"].includes(normalized)) return "Sáng";
  if (["afternoon", "afternoon shift", "ca chieu", "ca chiều"].includes(normalized)) return "Chiều";
  if (["evening", "night", "evening shift", "ca toi", "ca tối"].includes(normalized)) return "Tối";
  if (name) return name;
  const hour = Number(String(startTime ?? "00").slice(0, 2));
  if (hour < 11) return "Sáng";
  if (hour < 17) return "Chiều";
  return "Tối";
}

function roleTagText(value) {
  if (Array.isArray(value)) return value.map(roleTagText).filter(Boolean).join(", ") || "Chưa xác định";
  if (value && typeof value === "object") return value.name ?? value.label ?? "Chưa xác định";
  return value ? String(value) : "Chưa xác định";
}

function getScheduleBody(payload) {
  let body = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  if (body?.schedule && typeof body.schedule === "object" && !Array.isArray(body.schedule)) {
    body = { ...body, ...body.schedule };
  }
  return body ?? {};
}

function isOfficialShift(shift) {
  const officialFlag = shift.is_official ?? shift.isOfficial;
  if (officialFlag === false || ["0", "false", "no"].includes(String(officialFlag).toLowerCase())) return false;
  const type = String(shift.schedule_type ?? shift.type ?? "").toLowerCase();
  return !["draft", "unofficial", "proposed", "pending"].includes(type);
}

function normalizeSchedule(payload) {
  const body = getScheduleBody(payload);
  const shiftValue = Array.isArray(body) ? body : body.shifts ?? body.events ?? body.schedule_items ?? body.schedule;
  const rawShifts = Array.isArray(shiftValue) ? shiftValue : [];
  const publishedValue = body.official_published ?? body.is_official_published ?? body.isOfficialPublished ?? body.is_published ?? body.published;
  const status = String(body.status ?? body.schedule_status ?? "").toLowerCase();
  const booleanPublished = publishedValue === undefined || publishedValue === null
    ? null
    : typeof publishedValue === "boolean"
      ? publishedValue
      : ["1", "true", "yes", "published", "official"].includes(String(publishedValue).toLowerCase());
  const published = booleanPublished ?? (
    ["published", "official", "applied", "active"].includes(status)
    || Boolean(body.published_at ?? body.publishedAt)
    || (!status && Array.isArray(shiftValue))
  );

  const shifts = rawShifts.filter(isOfficialShift).map((shift, index) => {
    const date = String(shift.date ?? shift.shift_date ?? shift.work_date ?? shift.start_at ?? "").slice(0, 10);
    const rawStart = shift.start_time ?? shift.startTime ?? shift.starts_at ?? shift.start_at;
    const rawEnd = shift.end_time ?? shift.endTime ?? shift.ends_at ?? shift.end_at;
    const startTime = getTimeText(rawStart);
    const endTime = getTimeText(rawEnd);
    const startDateTime = makeDateTime(date, startTime);
    const endDateTime = makeDateTime(date, endTime);
    if (endDateTime && startDateTime && endDateTime <= startDateTime) endDateTime.setDate(endDateTime.getDate() + 1);

    const id = shift.id ?? shift.schedule_shift_id ?? `${date}-${startTime}-${index}`;
    const role = shift.role_tag ?? shift.roleTag ?? shift.role?.name ?? shift.required_role?.name;
    return {
      id,
      date,
      shiftName: shiftName(shift.shift_name ?? shift.shiftName ?? shift.name ?? shift.shift?.name, startTime),
      startTime,
      endTime,
      roleTag: roleTagText(role),
      status: getShiftStatus(shift.status ?? shift.request_status ?? shift.exchange_status ?? shift.leave_status, startDateTime, endDateTime),
      startDateTime,
      endDateTime,
      hours: Number(shift.hours ?? shift.duration_hours ?? 0),
    };
  }).filter((shift) => shift.date && shift.startDateTime);

  return {
    published,
    shifts: shifts.sort((a, b) => a.date.localeCompare(b.date) || a.startDateTime - b.startDateTime),
  };
}

function durationHours(shift) {
  if (Number.isFinite(shift.hours) && shift.hours > 0) return shift.hours;
  if (!shift.startDateTime || !shift.endDateTime) return 0;
  return Math.max(0, (shift.endDateTime - shift.startDateTime) / 3600000);
}

function formatHours(hours) {
  return Number.isInteger(hours) ? `${hours} giờ` : `${hours.toFixed(1)} giờ`;
}

function formatLongDate(value) {
  const date = parseLocalDate(value);
  const weekday = WEEKDAYS[date.getDay()];
  return `${weekday} – ${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || "Không thể tải lịch làm việc. Vui lòng thử lại.";
}

export default function MySchedulePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [weekStart, setWeekStart] = useState(() => normalizeWeekStart(searchParams.get("week")) ?? currentWeekStart());
  const [published, setPublished] = useState(false);
  const [shifts, setShifts] = useState([]);
  const [selectedShift, setSelectedShift] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [todayIso, setTodayIso] = useState(toIsoDate(new Date()));

  const days = useMemo(() => getDays(weekStart), [weekStart]);
  const shiftRows = useMemo(() => {
    const byName = new Map();
    shifts.forEach((shift) => {
      const current = byName.get(shift.shiftName);
      if (!current || shift.startTime < current.startTime) byName.set(shift.shiftName, shift);
    });
    return [...byName.values()].sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [shifts]);
  const totalHours = shifts.reduce((sum, shift) => sum + durationHours(shift), 0);

  const loadWeek = useCallback(async (targetWeek, { silent = false } = {}) => {
    if (!silent) setLoading(true);
    if (!silent) setErrorMessage("");

    try {
      const response = await getMySchedule({ week_start: targetWeek, view: "official" });
      const normalized = normalizeSchedule(response);
      setPublished(normalized.published);
      setShifts(normalized.shifts);
      setLastUpdated(new Date());
      if (!silent) {
        setSelectedShift(null);
      } else {
        setSelectedShift((current) => current
          ? normalized.shifts.find((shift) => String(shift.id) === String(current.id)) ?? null
          : null);
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
      if (!silent) {
        setPublished(false);
        setShifts([]);
        setSelectedShift(null);
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const queryWeek = normalizeWeekStart(searchParams.get("week"));
    if (queryWeek && queryWeek !== weekStart) setWeekStart(queryWeek);
  }, [searchParams, weekStart]);

  useEffect(() => {
    loadWeek(weekStart);
  }, [loadWeek, weekStart]);

  useEffect(() => {
    const refresh = () => {
      setTodayIso(toIsoDate(new Date()));
      loadWeek(weekStart, { silent: true });
    };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [loadWeek, weekStart]);

  const navigateWeek = (offset) => {
    const nextWeek = shiftWeek(weekStart, offset);
    setWeekStart(nextWeek);
    setSelectedShift(null);
    if (searchParams.has("week")) setSearchParams({});
  };

  const goToToday = () => {
    setWeekStart(currentWeekStart());
    setSelectedShift(null);
    if (searchParams.has("week")) setSearchParams({});
  };

  const openShiftDetails = (shift) => {
    if (shift.startDateTime <= new Date()) return;
    setSelectedShift(shift);
  };

  const getCellShifts = (day, rowName) => shifts.filter(
    (shift) => shift.date === day.iso && shift.shiftName === rowName,
  );

  return (
    <div className="mx-auto max-w-[1500px] pt-1">
      <header className="mb-5 flex items-start justify-between gap-3 pr-12">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Lịch làm việc</h1>
          <p className="mt-1 text-sm text-slate-500">Xem lịch làm việc chính thức của bạn.</p>
        </div>
        <span className="hidden items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700 sm:inline-flex">
          <CalendarDays className="h-4 w-4" /> Lịch của tôi
        </span>
      </header>

      {errorMessage && (
        <div className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{errorMessage}</span>
          <button type="button" onClick={() => loadWeek(weekStart)} className="inline-flex shrink-0 items-center gap-1 font-medium hover:text-red-900">
            <RefreshCw className="h-4 w-4" /> Thử lại
          </button>
        </div>
      )}

      <section className="mb-4 flex flex-col justify-between gap-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:px-5">
        <div>
          <p className="font-semibold text-slate-800">{formatWeek(weekStart)}</p>
          <p className="mt-1 text-xs text-slate-500">Tổng thời gian làm việc: <span className="font-semibold text-slate-700">{formatHours(totalHours)}</span></p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => navigateWeek(-1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
            <ChevronLeft className="h-4 w-4" /> Tuần trước
          </button>
          <button type="button" onClick={goToToday} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
            Hôm nay
          </button>
          <button type="button" onClick={() => navigateWeek(1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50">
            Tuần sau <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </section>

      {loading ? (
        <section className="flex min-h-[310px] items-center justify-center gap-2 rounded-2xl bg-white text-sm text-slate-500 shadow-sm">
          <LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải lịch tuần...
        </section>
      ) : !published ? (
        <section className="grid min-h-[310px] place-items-center rounded-2xl bg-white px-6 text-center shadow-sm">
          <div>
            <CalendarDays className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">Lịch tuần này chưa được công bố</p>
            <p className="mt-1 text-sm text-slate-500">Lịch sẽ xuất hiện tại đây sau khi Manager công bố.</p>
          </div>
        </section>
      ) : shifts.length === 0 ? (
        <section className="grid min-h-[310px] place-items-center rounded-2xl bg-white px-6 text-center shadow-sm">
          <div>
            <CalendarDays className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 font-medium text-slate-700">Bạn không có ca làm việc trong tuần này</p>
          </div>
        </section>
      ) : (
        <>
          <section className="hidden overflow-x-auto rounded-2xl border border-slate-100 bg-white p-4 shadow-sm md:block md:p-5">
            <div className="min-w-[900px]">
              <div className="grid grid-cols-[130px_repeat(7,minmax(0,1fr))] border-b border-slate-200 pb-3 text-center text-xs text-slate-500">
                <div className="px-2 text-left font-medium">Ca</div>
                {days.map((day) => (
                  <div key={day.iso} className={`px-2 ${day.iso === todayIso ? "font-semibold text-blue-700" : ""}`}>
                    <span className="block">{day.shortDay}</span>
                    <span className="mt-1 block text-[11px] font-normal">{day.shortDate}</span>
                  </div>
                ))}
              </div>
              <div>
                {shiftRows.map((row) => (
                  <div key={row.shiftName} className="grid min-h-[88px] grid-cols-[130px_repeat(7,minmax(0,1fr))] border-b border-slate-100 last:border-b-0">
                    <div className="flex flex-col justify-center px-2 py-3 text-left">
                      <span className="text-sm font-semibold text-slate-800">{row.shiftName}</span>
                    </div>
                    {days.map((day) => {
                      const cellShifts = getCellShifts(day, row.shiftName);
                      return (
                        <div key={day.iso} className="p-1.5">
                          {cellShifts.length ? (
                            <div className="space-y-1.5">
                              {cellShifts.map((shift) => (
                                <button
                                  key={shift.id}
                                  type="button"
                                  onClick={() => openShiftDetails(shift)}
                                  disabled={shift.startDateTime <= new Date()}
                                  className={`min-h-[70px] w-full rounded-xl p-2 text-left transition ${
                                    shift.startDateTime > new Date()
                                      ? "bg-blue-50/80 hover:bg-blue-100"
                                      : "bg-slate-50 text-slate-500"
                                  } disabled:cursor-default`}
                                >
                                  <span className="block truncate text-xs font-semibold text-slate-800">{shift.roleTag}</span>
                                  <span className="mt-1 block text-[10px] text-slate-500">{shift.startTime}–{shift.endTime}</span>
                                  <span className={`mt-1.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-medium ${getStatusClass(shift.status)}`}>
                                    {getStatusLabel(shift.status)}
                                  </span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            <div className="h-full min-h-[66px] rounded-xl bg-slate-50/80" aria-label="Không có ca" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-3 md:hidden">
            {days.map((day) => {
              const dayShifts = shifts.filter((shift) => shift.date === day.iso);
              return (
                <article key={day.iso} className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm">
                  <h2 className={`text-sm font-semibold ${day.iso === todayIso ? "text-blue-700" : "text-slate-800"}`}>
                    {day.weekday}, {day.shortDate}
                    {day.iso === todayIso && <span className="ml-2 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">Hôm nay</span>}
                  </h2>
                  {dayShifts.length === 0 ? (
                    <p className="mt-3 text-xs text-slate-400">Không có ca làm việc</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {dayShifts.map((shift) => (
                        <button
                          key={shift.id}
                          type="button"
                          onClick={() => openShiftDetails(shift)}
                          disabled={shift.startDateTime <= new Date()}
                          className="w-full rounded-xl border border-slate-100 bg-slate-50 p-3 text-left disabled:cursor-default"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-sm font-semibold text-slate-800">Ca {shift.shiftName} · {shift.roleTag}</p>
                              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                <Clock3 className="h-3.5 w-3.5" /> {shift.startTime}–{shift.endTime}
                              </p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${getStatusClass(shift.status)}`}>
                              {getStatusLabel(shift.status)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        </>
      )}

      {selectedShift && published && (
        <section className="ml-auto mt-4 max-w-xl rounded-2xl border border-slate-100 bg-white p-5 shadow-sm" aria-labelledby="schedule-shift-detail-title">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 id="schedule-shift-detail-title" className="text-base font-semibold text-slate-900">Chi tiết ca</h2>
              <p className="mt-1 text-sm font-medium text-slate-800">{formatLongDate(selectedShift.date)}</p>
            </div>
            <button type="button" onClick={() => setSelectedShift(null)} aria-label="Đóng chi tiết ca" className="rounded-full p-1 text-slate-400 hover:bg-slate-100">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-3 space-y-2 text-sm text-slate-500">
            <p>Ca {selectedShift.shiftName}: {selectedShift.startTime}–{selectedShift.endTime}</p>
            <p>Vai trò: {selectedShift.roleTag}</p>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${getStatusClass(selectedShift.status)}`}>
              {selectedShift.status === "completed" ? <CheckCircle2 className="h-3.5 w-3.5" /> : <Clock3 className="h-3.5 w-3.5" />}
              {getStatusLabel(selectedShift.status)}
            </span>
          </div>
          {selectedShift.startDateTime > new Date() && (
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate(`/employees/shift-exchange?shiftId=${encodeURIComponent(selectedShift.id)}`)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Yêu cầu đổi ca
              </button>
              <button
                type="button"
                onClick={() => navigate(`/employees/leave?shiftId=${encodeURIComponent(selectedShift.id)}`)}
                className="rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
              >
                Xin nghỉ
              </button>
            </div>
          )}
        </section>
      )}

      {lastUpdated && (
        <p className="mt-3 text-right text-[11px] text-slate-400">Tự cập nhật · lần kiểm tra gần nhất {lastUpdated.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</p>
      )}
    </div>
  );
}

function normalizeWeekStart(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}/.test(value)) return null;
  return toIsoDate(mondayOf(value));
}
