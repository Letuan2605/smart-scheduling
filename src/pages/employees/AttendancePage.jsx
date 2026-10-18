import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  LogIn,
  LogOut,
  MapPin,
  RefreshCw,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getMySchedule } from "../../services/scheduleService";
import {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceConfig,
} from "../../services/attendanceService";
import { checkLocationWithinRadius } from "../../utils/attendance";

function toIsoDate(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getMonday(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function getTimeText(value) {
  if (!value) return "--:--";
  const match = String(value).match(/(?:T|\s)?(\d{2}:\d{2})/);
  if (match) return match[1];
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function makeDateTime(date, time) {
  const day = String(date || "").slice(0, 10);
  if (!day) return null;
  const parts = String(time || "00:00").slice(0, 5).split(":").map(Number);
  const result = new Date(day + "T00:00:00");
  result.setHours(parts[0] || 0, parts[1] || 0, 0, 0);
  return result;
}

function getScheduleBody(payload) {
  let body = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  if (body?.schedule && !Array.isArray(body.schedule)) {
    body = { ...body, ...body.schedule };
  }
  return body || {};
}

function getTodayShifts(payload, today) {
  const body = getScheduleBody(payload);
  const raw = Array.isArray(body)
    ? body
    : body.shifts || body.events || body.schedule_items || body.schedule || [];

  return (Array.isArray(raw) ? raw : [])
    .filter((item) => {
      const official = item.is_official ?? item.isOfficial;
      const type = String(item.schedule_type ?? item.type ?? item.status ?? "").toLowerCase();
      const explicitlyNotOfficial = ["0", "false", "no"].includes(String(official).toLowerCase());
      return !explicitlyNotOfficial && !["draft", "unofficial", "proposed", "pending"].includes(type);
    })
    .map((item, index) => {
      const date = String(
        item.date ?? item.shift_date ?? item.work_date ?? item.start_at ?? item.starts_at ?? "",
      ).slice(0, 10);
      const startTime = getTimeText(item.start_time ?? item.startTime ?? item.starts_at ?? item.start_at);
      const endTime = getTimeText(item.end_time ?? item.endTime ?? item.ends_at ?? item.end_at);
      const startDateTime = makeDateTime(date, startTime);
      let endDateTime = makeDateTime(date, endTime);
      if (startDateTime && endDateTime && endDateTime <= startDateTime) {
        endDateTime.setDate(endDateTime.getDate() + 1);
      }
      return {
        id: item.id ?? item.schedule_shift_id ?? date + "-" + startTime + "-" + index,
        date,
        shiftName: item.shift_name ?? item.shiftName ?? item.name ?? item.shift?.name ?? "Ca làm việc",
        startTime,
        endTime,
        roleTag: item.role_tag ?? item.roleTag ?? item.role?.name ?? item.required_role?.name ?? "Chưa xác định",
        startDateTime,
        endDateTime,
      };
    })
    .filter((shift) => shift.date === today && shift.startDateTime && shift.endDateTime)
    .sort((a, b) => a.startDateTime - b.startDateTime);
}

function getRecords(payload) {
  const body = payload?.data ?? payload;
  if (Array.isArray(body)) return body;
  if (Array.isArray(body?.records)) return body.records;
  if (Array.isArray(body?.attendance)) return body.attendance;
  if (Array.isArray(body?.items)) return body.items;
  return [];
}

function getRecordShiftId(record) {
  return record.shift_id ?? record.shiftId ?? record.shift?.id;
}

function getRecordTime(record, kind) {
  if (kind === "in") return record.check_in_at ?? record.checkInAt ?? record.check_in ?? record.clock_in;
  return record.check_out_at ?? record.checkOutAt ?? record.check_out ?? record.clock_out;
}

function formatClock(value) {
  if (!value) return "--:--:--";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? String(value)
    : date.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function formatDate(value) {
  const date = new Date(String(value).slice(0, 10) + "T00:00:00");
  return Number.isNaN(date.getTime())
    ? String(value || "—")
    : date.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

function getStatus(record) {
  const status = String(record?.status ?? "").toLowerCase().replace(/[\s-]+/g, "_");
  if (status.includes("missing_checkout") || status.includes("missing_check_out")) {
    return { label: "Missing-Checkout", style: "bg-rose-50 text-rose-700" };
  }
  if (getRecordTime(record, "out") || ["completed", "checked_out"].includes(status)) {
    return { label: "Đã hoàn tất", style: "bg-emerald-50 text-emerald-700" };
  }
  if (getRecordTime(record, "in") || ["checked_in", "in_progress"].includes(status)) {
    return { label: "Đang làm", style: "bg-blue-50 text-blue-700" };
  }
  return { label: "Chưa chấm công", style: "bg-slate-100 text-slate-600" };
}

function getErrorMessage(error) {
  return error?.response?.data?.message || error?.message || "Không thể thực hiện chấm công. Vui lòng thử lại.";
}

function readBrowserLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Trình duyệt này không hỗ trợ vị trí. Hãy mở trang bằng trình duyệt hiện đại và thử lại."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => resolve({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      }),
      (error) => {
        if (error.code === 1) {
          reject(new Error("Bạn chưa cấp quyền vị trí. Hãy cho phép Location trong biểu tượng khóa cạnh địa chỉ trang, sau đó thử lại."));
        } else if (error.code === 2) {
          reject(new Error("Không xác định được vị trí hiện tại. Hãy bật GPS hoặc kiểm tra kết nối mạng."));
        } else if (error.code === 3) {
          reject(new Error("Lấy vị trí mất quá nhiều thời gian. Hãy thử lại."));
        } else {
          reject(new Error("Không lấy được vị trí hiện tại. Hãy bật quyền vị trí cho trình duyệt rồi thử lại."));
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  });
}

function getDurationText(minutes) {
  const safeMinutes = Math.max(0, Number(minutes) || 0);
  const hours = Math.floor(safeMinutes / 60);
  const remaining = safeMinutes % 60;
  return hours + " giờ " + String(remaining).padStart(2, "0") + " phút";
}

function normalizeConfig(payload, current) {
  const body = payload?.data ?? payload ?? {};
  const store = body.store ?? body.location ?? {};
  return {
    store_latitude: Number(body.store_latitude ?? body.latitude ?? store.latitude ?? store.lat ?? current.store_latitude),
    store_longitude: Number(body.store_longitude ?? body.longitude ?? store.longitude ?? store.lng ?? current.store_longitude),
    allowed_radius_meters: Number(body.allowed_radius_meters ?? body.radius_meters ?? body.allowed_radius ?? store.radius_meters ?? current.allowed_radius_meters),
    check_in_window_minutes: Number(body.check_in_window_minutes ?? body.early_check_in_minutes ?? body.check_in_before_minutes ?? current.check_in_window_minutes),
  };
}

export default function AttendancePage() {
  const { user } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const [shifts, setShifts] = useState([]);
  const [records, setRecords] = useState([]);
  const [config, setConfig] = useState({
    store_latitude: 10.7769,
    store_longitude: 106.7009,
    allowed_radius_meters: 200,
    check_in_window_minutes: 15,
  });
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [success, setSuccess] = useState(null);

  const selectedShift = useMemo(
    () => shifts.find((shift) => String(shift.id) === String(selectedShiftId)) || shifts[0] || null,
    [shifts, selectedShiftId],
  );
  const selectedRecord = useMemo(
    () => selectedShift
      ? records.find((record) => String(getRecordShiftId(record)) === String(selectedShift.id))
      : null,
    [records, selectedShift],
  );

  const refresh = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const monday = toIsoDate(getMonday(new Date()));
      const results = await Promise.allSettled([
        getMySchedule({ week_start: monday, view: "official" }),
        getAttendance(),
        getAttendanceConfig(),
      ]);
      if (results[0].status === "fulfilled") {
        setShifts(getTodayShifts(results[0].value, toIsoDate(new Date())));
      } else {
        setErrorMessage(getErrorMessage(results[0].reason));
      }
      if (results[1].status === "fulfilled") {
        const ownRecords = getRecords(results[1].value).filter((record) => {
          const recordEmail = record.employee_email ?? record.employee?.email;
          const recordUserId = record.employee_id ?? record.employeeId ?? record.employee?.id;
          if (recordEmail && user?.email) return recordEmail === user.email;
          if (recordUserId != null && user?.id != null) return String(recordUserId) === String(user.id);
          return true;
        });
        setRecords(ownRecords);
      } else {
        setErrorMessage(getErrorMessage(results[1].reason));
      }
      if (results[2].status === "fulfilled") {
        setConfig((current) => normalizeConfig(results[2].value, current));
      }
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }, [user?.email, user?.id]);

  useEffect(() => {
    refresh(true);
    const clockTimer = window.setInterval(() => setNow(new Date()), 1000);
    const refreshTimer = window.setInterval(() => refresh(false), 30000);
    const handleFocus = () => refresh(false);
    window.addEventListener("focus", handleFocus);
    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(refreshTimer);
      window.removeEventListener("focus", handleFocus);
    };
  }, [refresh]);

  useEffect(() => {
    if (shifts.length && !shifts.some((shift) => String(shift.id) === String(selectedShiftId))) {
      setSelectedShiftId(String(shifts[0].id));
    }
  }, [shifts, selectedShiftId]);

  const checkInWindow = useMemo(() => {
    if (!selectedShift) return { allowed: false, message: "" };
    const windowStart = new Date(
      selectedShift.startDateTime.getTime() - Number(config.check_in_window_minutes || 15) * 60000,
    );
    if (now < windowStart) {
      return {
        allowed: false,
        message: "Check-in mở lúc " + formatClock(windowStart) + " (" + config.check_in_window_minutes + " phút trước ca).",
      };
    }
    if (now > selectedShift.endDateTime) {
      return { allowed: false, message: "Ca đã kết thúc. Bạn không thể check-in cho ca này." };
    }
    return { allowed: true, message: "Bạn đang trong khung giờ được phép check-in." };
  }, [selectedShift, config.check_in_window_minutes, now]);

  const actionLabel = selectedRecord && !getRecordTime(selectedRecord, "out") ? "Check-out" : "Check-in";
  const isCheckingOut = actionLabel === "Check-out";
  const canSubmit = Boolean(
    selectedShift
    && !busy
    && (isCheckingOut || (!selectedRecord && checkInWindow.allowed)),
  );

  const handleAttendance = async () => {
    if (!selectedShift || !canSubmit) return;
    setBusy(true);
    setErrorMessage("");
    try {
      const location = await readBrowserLocation();
      const geofence = checkLocationWithinRadius(location, config);
      if (!geofence.allowed) throw new Error("Bạn đang ở ngoài khu vực cho phép");

      const result = isCheckingOut
        ? await checkOut({ shift_id: selectedShift.id, location })
        : await checkIn({ shift_id: selectedShift.id, location });
      const responseBody = result?.data ?? result;
      const record = responseBody?.attendance ?? responseBody?.record ?? responseBody;
      await refresh(false);
      const time = isCheckingOut ? getRecordTime(record, "out") : getRecordTime(record, "in");
      const checkInAt = getRecordTime(record, "in");
      const checkOutAt = getRecordTime(record, "out");
      const duration = record.total_working_minutes
        ?? record.totalWorkingMinutes
        ?? (checkInAt && checkOutAt ? Math.round((new Date(checkOutAt) - new Date(checkInAt)) / 60000) : null);
      setSuccess({
        action: isCheckingOut ? "Check-out" : "Check-in",
        time: formatClock(time),
        duration: duration == null ? null : getDurationText(duration),
      });
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };

  const sortedRecords = useMemo(
    () => [...records].sort((a, b) => {
      const dateA = a.shift?.date ?? a.date ?? a.shift_date ?? "";
      const dateB = b.shift?.date ?? b.date ?? b.shift_date ?? "";
      return String(dateB).localeCompare(String(dateA));
    }),
    [records],
  );

  return (
    <div className="mx-auto max-w-6xl pb-8">
      <header className="mb-6 flex flex-col gap-4 pr-12 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-blue-600">Nhân viên</p>
          <h1 className="text-2xl font-bold text-slate-900">Chấm công</h1>
          <p className="mt-1 text-sm text-slate-500">Check-in và check-out theo ca Official được phân công.</p>
        </div>
        <div className="flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-sm sm:self-auto">
          <Clock3 className="h-4 w-4 text-blue-600" />
          <span className="font-mono text-lg font-semibold tabular-nums text-slate-800">
            {now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </span>
        </div>
      </header>

      {errorMessage && (
        <div role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p className="flex-1">{errorMessage}</p>
          <button type="button" onClick={() => setErrorMessage("")} aria-label="Đóng thông báo" className="rounded p-0.5 hover:bg-rose-100">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:p-7">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-slate-900">Ca làm việc hôm nay</h2>
            </div>
            <p className="mt-1 text-sm capitalize text-slate-500">
              {now.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => refresh(true)}
            disabled={loading || busy}
            className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw className={"h-3.5 w-3.5 " + (loading ? "animate-spin" : "")} />
            Làm mới
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải ca hôm nay...
          </div>
        ) : shifts.length === 0 ? (
          <div className="grid min-h-56 place-items-center rounded-xl bg-slate-50 px-5 text-center">
            <div>
              <CalendarClock className="mx-auto h-9 w-9 text-slate-300" />
              <p className="mt-3 font-medium text-slate-700">Hôm nay bạn không có ca làm việc</p>
              <p className="mt-1 text-sm text-slate-500">Các ca Official được phân công sẽ hiển thị tại đây.</p>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-3">
              {shifts.length > 1 && (
                <label className="block text-sm font-medium text-slate-700">
                  Chọn ca cần chấm công
                  <select
                    value={String(selectedShift?.id ?? "")}
                    onChange={(event) => setSelectedShiftId(event.target.value)}
                    className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    {shifts.map((shift) => (
                      <option key={shift.id} value={String(shift.id)}>
                        Ca {shift.shiftName} · {shift.startTime}–{shift.endTime} · {shift.roleTag}
                      </option>
                    ))}
                  </select>
                </label>
              )}

              {selectedShift && (
                <article className="rounded-xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-blue-700">CA ĐƯỢC PHÂN CÔNG</p>
                      <h3 className="mt-1 text-lg font-semibold text-slate-900">Ca {selectedShift.shiftName}</h3>
                      <p className="mt-1 text-sm text-slate-600">{selectedShift.roleTag}</p>
                    </div>
                    <span className={"rounded-full px-3 py-1 text-xs font-semibold " + getStatus(selectedRecord || {}).style}>
                      {selectedRecord ? getStatus(selectedRecord).label : "Chưa check-in"}
                    </span>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-white/80 p-3">
                      <p className="text-xs text-slate-500">Bắt đầu</p>
                      <p className="mt-1 font-semibold text-slate-800">{selectedShift.startTime}</p>
                    </div>
                    <div className="rounded-lg bg-white/80 p-3">
                      <p className="text-xs text-slate-500">Kết thúc</p>
                      <p className="mt-1 font-semibold text-slate-800">{selectedShift.endTime}</p>
                    </div>
                  </div>
                  {selectedRecord && (
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>Check-in: <strong>{formatClock(getRecordTime(selectedRecord, "in"))}</strong></span>
                      {getRecordTime(selectedRecord, "out") && (
                        <span>Check-out: <strong>{formatClock(getRecordTime(selectedRecord, "out"))}</strong></span>
                      )}
                    </div>
                  )}
                </article>
              )}

              <div className="flex items-start gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-3 text-xs leading-5 text-slate-600">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <p>Hệ thống xác minh vị trí trong bán kính {config.allowed_radius_meters || 200} m quanh cửa hàng. Vị trí chỉ được gửi khi bạn chấm công.</p>
              </div>
            </div>

            <div className="flex flex-col justify-center rounded-xl border border-slate-100 p-5 text-center">
              {selectedRecord && !getRecordTime(selectedRecord, "out") ? (
                <>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <p className="mt-3 font-semibold text-slate-900">Bạn đã check-in</p>
                  <p className="mt-1 text-sm text-slate-500">Lúc {formatClock(getRecordTime(selectedRecord, "in"))}</p>
                  {getStatus(selectedRecord).label === "Missing-Checkout" && (
                    <p className="mt-2 text-xs font-medium text-rose-700">Ca này đã được đánh dấu Missing-Checkout.</p>
                  )}
                </>
              ) : selectedRecord && getRecordTime(selectedRecord, "out") ? (
                <>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <p className="mt-3 font-semibold text-slate-900">Ca đã chấm công đầy đủ</p>
                  <p className="mt-1 text-sm text-slate-500">Check-out lúc {formatClock(getRecordTime(selectedRecord, "out"))}</p>
                  <button type="button" disabled className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 px-5 py-3 font-semibold text-slate-400">
                    <CheckCircle2 className="h-5 w-5" /> Đã hoàn tất
                  </button>
                </>
              ) : (
                <>
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-50 text-blue-600">
                    <MapPin className="h-7 w-7" />
                  </div>
                  <p className="mt-3 font-semibold text-slate-900">Sẵn sàng chấm công</p>
                  <p className="mt-1 min-h-10 text-xs leading-5 text-slate-500">
                    {checkInWindow.message}
                  </p>
                </>
              )}

              {!(selectedRecord && getRecordTime(selectedRecord, "out")) && (
                <button
                  type="button"
                  onClick={handleAttendance}
                  disabled={!canSubmit}
                  className={
                    "mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-semibold text-white shadow-sm transition " +
                    (canSubmit
                      ? isCheckingOut
                        ? "bg-emerald-600 hover:bg-emerald-700"
                        : "bg-blue-600 hover:bg-blue-700"
                      : "cursor-not-allowed bg-slate-300")
                  }
                >
                  {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : isCheckingOut ? <LogOut className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
                  {busy ? "Đang xác minh vị trí..." : actionLabel}
                </button>
              )}
              <p className="mt-3 text-[11px] leading-4 text-slate-400">
                {isCheckingOut
                  ? "Hãy check-out sau khi hoàn thành ca."
                  : "Check-in mở " + (config.check_in_window_minutes || 15) + " phút trước giờ bắt đầu ca."}
              </p>
            </div>
          </div>
        )}
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="font-semibold text-slate-900">Lịch sử chấm công</h2>
            <p className="mt-1 text-xs text-slate-500">Các lần check-in và check-out của {user?.name || "bạn"}.</p>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600">{sortedRecords.length} ca</span>
        </div>
        {sortedRecords.length === 0 ? (
          <div className="px-5 py-12 text-center text-sm text-slate-500">Chưa có lịch sử chấm công.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Ngày</th>
                  <th className="px-5 py-3">Ca</th>
                  <th className="px-5 py-3">Giờ vào</th>
                  <th className="px-5 py-3">Giờ ra</th>
                  <th className="px-5 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedRecords.map((record) => {
                  const shift = record.shift || {};
                  const date = shift.date ?? record.date ?? record.shift_date ?? "";
                  const status = getStatus(record);
                  return (
                    <tr key={record.id ?? String(getRecordShiftId(record)) + "-" + String(getRecordTime(record, "in"))} className="text-slate-700">
                      <td className="whitespace-nowrap px-5 py-3.5">{formatDate(date)}</td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-800">Ca {shift.shift_name ?? shift.shiftName ?? record.shift_name ?? "Làm việc"}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {(shift.start_time ?? shift.startTime ?? record.start_time ?? "--:--") + "–" + (shift.end_time ?? shift.endTime ?? record.end_time ?? "--:--")}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">{formatClock(getRecordTime(record, "in"))}</td>
                      <td className="whitespace-nowrap px-5 py-3.5">{formatClock(getRecordTime(record, "out"))}</td>
                      <td className="px-5 py-3.5">
                        <span className={"whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium " + status.style}>{status.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {success && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSuccess(null);
        }}>
          <section role="dialog" aria-modal="true" aria-labelledby="attendance-success-title" className="w-full max-w-sm rounded-2xl bg-white p-6 text-center shadow-xl">
            <button type="button" onClick={() => setSuccess(null)} aria-label="Đóng" className="ml-auto block rounded-lg p-1 text-slate-400 hover:bg-slate-100">
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 id="attendance-success-title" className="mt-4 text-lg font-semibold text-slate-900">{success.action} thành công</h2>
            <p className="mt-2 text-sm text-slate-600">{success.action} thành công lúc <strong>{success.time}</strong></p>
            {success.duration && <p className="mt-1 text-sm text-slate-600">Tổng thời gian làm việc: <strong>{success.duration}</strong></p>}
            <button type="button" onClick={() => setSuccess(null)} className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700">Đóng</button>
          </section>
        </div>
      )}
    </div>
  );
}
