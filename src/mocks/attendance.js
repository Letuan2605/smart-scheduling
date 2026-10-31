// MOCK-ONLY: xóa khi có backend.
import { getMockMySchedule } from "./mySchedule.js";
import { getDefaultAttendanceConfig } from "../utils/attendance.js";
import { isPeriodLocked, loadDb, saveDb, notifyListeners, addNotification } from "./db.js";
import { getNow } from "./dateUtils.js";

const ATTENDANCE_KEY = "smart-scheduling.mock-attendance.v1";
const NOTIFICATIONS_KEY = "smart-scheduling.mock-notifications.v1";

function currentUser() {
  try {
    if (typeof sessionStorage !== "undefined") {
      const s = sessionStorage.getItem("user") || sessionStorage.getItem("SMART_SCHEDULING_CURRENT_USER");
      if (s) return JSON.parse(s);
    }
    return JSON.parse(localStorage.getItem("user") || localStorage.getItem("SMART_SCHEDULING_CURRENT_USER") || "null") ?? {};
  } catch {
    return {};
  }
}

function userEmail(user = currentUser()) {
  return user.email || ("staff-" + (user.id ?? "mock") + "@smart-scheduling.local");
}

let inMemoryRecords = [];
function readRecords() {
  try {
    if (typeof localStorage !== "undefined") {
      const value = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "[]");
      return Array.isArray(value) ? value : [];
    }
    return inMemoryRecords;
  } catch {
    return inMemoryRecords;
  }
}

function saveRecords(records) {
  inMemoryRecords = records;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
    }
  } catch {
    /* ignore */
  }
}

export function clearMockAttendance() {
  inMemoryRecords = [];
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem(ATTENDANCE_KEY);
    }
  } catch {
    /* ignore */
  }
}

function notify(user, action, record) {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]");
    const notifications = Array.isArray(saved) ? saved : [];
    const isCheckIn = action === "check_in";
    notifications.unshift({
      id: "attendance-notice-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      type: "attendance_" + action,
      title: isCheckIn ? "Check-in thành công" : "Check-out thành công",
      message: record.shift.shift_name + " ngày " + record.shift.date + ": " + (isCheckIn ? "đã check-in." : "đã check-out."),
      target_url: "/employees/attendance",
      recipient_email: userEmail(user),
      created_at: new Date().toISOString(),
      read: false,
    });
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch {
    // Attendance records are saved separately from in-app notifications.
  }
}

function parseDateTime(date, time) {
  const value = new Date(String(date).slice(0, 10) + "T00:00:00");
  const parts = String(time ?? "00:00").slice(0, 5).split(":").map(Number);
  value.setHours(parts[0] ?? 0, parts[1] ?? 0, 0, 0);
  return value;
}

function getShiftEnd(shift) {
  const start = parseDateTime(shift.date, shift.start_time ?? shift.startTime);
  const end = parseDateTime(shift.date, shift.end_time ?? shift.endTime);
  if (end <= start) end.setDate(end.getDate() + 1);
  return end;
}

function todaySchedule() {
  const now = getNow();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weekStart = monday.getFullYear() + "-" + String(monday.getMonth() + 1).padStart(2, "0") + "-" + String(monday.getDate()).padStart(2, "0");
  const response = getMockMySchedule({ week_start: weekStart, view: "official" });
  const today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  return (response.shifts ?? []).filter((shift) => String(shift.date).slice(0, 10) === today && shift.is_official !== false);
}

function normalizeShift(shift) {
  return {
    id: shift.id,
    date: String(shift.date).slice(0, 10),
    shift_name: shift.shift_name ?? shift.shiftName ?? "Ca làm việc",
    start_time: shift.start_time ?? shift.startTime,
    end_time: shift.end_time ?? shift.endTime,
    role_tag: shift.role_tag ?? shift.roleTag ?? "",
  };
}

// MOCK: cấu hình tọa độ cửa hàng và bán kính cho phép (US10)
const STORE_LOCATION = getDefaultAttendanceConfig();

// MOCK: thay bằng backend thật - công thức Haversine tính khoảng cách (mét)
function haversineDistance(lat1, lon1, lat2, lon2) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371000 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// MOCK: đồng bộ sổ cái db.attendance và thông báo Manager
function syncToDb(user, normalizedShift, kind, now) {
  try {
    const db = loadDb();
    if (!db) return;
    if (!db.attendance) db.attendance = [];
    const empId = user.employeeId || user.id;
    const shiftDateIso = String(normalizedShift?.date || now.toISOString().slice(0, 10));
    const shiftName = normalizedShift?.shift_name || "Sáng";
    const minutes = now.getHours() * 60 + now.getMinutes();
    const hh = String(Math.floor(minutes / 60)).padStart(2, "0");
    const mm = String(minutes % 60).padStart(2, "0");

    let att = db.attendance.find((a) => a.employeeId === empId && a.iso === shiftDateIso && (a.shiftName === shiftName || a.shiftName.includes(shiftName)));
    if (!att) {
      att = {
        id: `${empId}_${shiftDateIso}_${shiftName}`,
        employeeId: empId,
        iso: shiftDateIso,
        shiftName,
        checkInMin: kind === "in" ? minutes : null,
        checkIn: kind === "in" ? `${hh}:${mm}` : null,
        checkOutMin: kind === "out" ? minutes : null,
        checkOut: kind === "out" ? `${hh}:${mm}` : null,
        adjusted: false,
        openShiftBonus: 0,
      };
      db.attendance.push(att);
    } else {
      if (kind === "in") {
        att.checkInMin = minutes;
        att.checkIn = `${hh}:${mm}`;
      } else {
        att.checkOutMin = minutes;
        att.checkOut = `${hh}:${mm}`;
      }
    }
    addNotification({
      recipientUserId: "manager",
      title: kind === "in" ? "Nhân viên đã check-in" : "Nhân viên đã check-out",
      message: `Nhân viên ${user.name || empId} đã check-${kind} ca ${shiftName} lúc ${hh}:${mm}.`,
      type: kind === "in" ? "attendance_check_in" : "attendance_check_out",
      link: "/manager/attendance",
    });
    saveDb();
    notifyListeners();
  } catch (err) {
    console.error("Lỗi đồng bộ vào db.attendance:", err);
  }
}

export function getMockAttendanceConfig() {
  return STORE_LOCATION;
}

export function getMockAttendance() {
  const user = currentUser();
  const userUid = user?.employeeId || user?.id;
  const userEm = userEmail(user);
  const now = getNow();

  // 1. Đọc sổ cái db.attendance (SSOT đồng bộ với Manager đối soát & điều chỉnh)
  const db = loadDb();
  const dbList = (db?.attendance || []).filter(
    (a) => (userUid && String(a.employeeId) === String(userUid)) || (user?.email && a.email === user.email)
  );

  const dbRecords = dbList.map((a) => {
    const isMissing = a.status === "missing_checkout" || a.status === "missing_check_out";
    let status = a.status || (a.checkOut ? "completed" : a.checkIn ? "in_progress" : "upcoming");
    if (a.adjusted) status = "completed";

    let durationMins = null;
    if (a.checkInMin != null && a.checkOutMin != null) {
      durationMins = Math.max(0, a.checkOutMin - a.checkInMin);
    }

    return {
      id: a.id,
      employee_id: a.employeeId,
      employee_email: userEm,
      shift_id: a.id,
      shift: {
        id: a.id,
        date: a.iso,
        shift_name: a.shiftName,
        start_time: a.checkIn || a.start || "--:--",
        end_time: a.checkOut || a.end || "--:--",
      },
      check_in_at: a.checkIn ? `${a.iso}T${a.checkIn}:00` : null,
      check_out_at: a.checkOut ? `${a.iso}T${a.checkOut}:00` : null,
      total_working_minutes: durationMins,
      status: isMissing ? "missing_checkout" : status,
      adjusted: Boolean(a.adjusted),
      original_check_in: a.originalCheckIn,
      original_check_out: a.originalCheckOut,
      adjust_reason: a.adjustReason || a.reason,
      late_minutes: a.lateMinutes || 0,
      early_minutes: a.earlyMinutes || 0,
    };
  });

  // 2. Đọc các bản ghi vừa thao tác trên trình duyệt (readRecords)
  let localRecords = readRecords().filter((r) => r.employee_email === userEm);
  let changed = false;
  localRecords = localRecords.map((record) => {
    if (record.check_out_at || record.status === "missing_checkout") return record;
    if (getShiftEnd(record.shift) > now) return record;
    changed = true;
    return { ...record, status: "missing_checkout" };
  });
  if (changed) saveRecords(localRecords);

  // 3. Hợp nhất: ưu tiên bản ghi mới nhất theo ngày và ca
  const map = new Map();
  dbRecords.forEach((r) => {
    map.set(`${r.shift?.date}_${r.shift?.shift_name}`, r);
  });
  localRecords.forEach((r) => {
    const key = `${r.shift?.date}_${r.shift?.shift_name}`;
    const existing = map.get(key);
    if (!existing || (r.check_out_at && !existing.check_out_at)) {
      map.set(key, { ...existing, ...r });
    }
  });

  return Array.from(map.values()).sort(
    (a, b) => new Date(b.shift?.date || b.check_in_at) - new Date(a.shift?.date || a.check_in_at)
  );
}

// MOCK: thay bằng backend thật (US24 - Check-in hợp đồng chuẩn)
export function createMockCheckIn(data) {
  const user = currentUser();
  const shiftId = data?.shift_id ?? data?.shiftId;
  const lat = data?.latitude ?? data?.location?.latitude;
  const lng = data?.longitude ?? data?.location?.longitude;

  // 1. Kiểm tra có ca của chính nhân viên trong ngày (NO_SHIFT)
  const scheduleShifts = todaySchedule();
  let shift = shiftId ? scheduleShifts.find((s) => String(s.id) === String(shiftId)) : null;
  if (!shift && data?.shiftName) {
    shift = scheduleShifts.find((s) => (s.shift_name || s.shiftName)?.includes(data.shiftName));
  }
  if (!shift && !shiftId && !data?.shiftName && scheduleShifts.length > 0) shift = scheduleShifts[0];
  if (!shift) {
    return { ok: false, code: "NO_SHIFT", message: "Hôm nay bạn không có ca làm việc" };
  }

  // 2. Kiểm tra đã check-in chưa (ALREADY_CHECKED_IN)
  const records = readRecords();
  const existing = records.find(
    (r) => r.employee_email === userEmail(user) && String(r.shift_id) === String(shift.id)
  );
  if (existing?.check_in_at) {
    return { ok: false, code: "ALREADY_CHECKED_IN", message: "Bạn đã check-in cho ca này rồi." };
  }

  // 3. Trong khung giờ cho phép (OUT_OF_TIME_WINDOW)
  const now = getNow();
  const normalizedShift = normalizeShift(shift);
  const startsAt = parseDateTime(normalizedShift.date, normalizedShift.start_time);
  const endsAt = getShiftEnd(normalizedShift);
  const minutes = STORE_LOCATION.check_in_window_minutes || 15;
  const windowStart = new Date(startsAt.getTime() - minutes * 60000);
  if (now < windowStart || now > endsAt) {
    const hh = String(windowStart.getHours()).padStart(2, "0");
    const mm = String(windowStart.getMinutes()).padStart(2, "0");
    return { ok: false, code: "OUT_OF_TIME_WINDOW", message: `Check-in mở lúc ${hh}:${mm} (${minutes} phút trước ca đến hết ca).` };
  }

  // 4. Khoảng cách đến cửa hàng không vượt bán kính (OUT_OF_AREA)
  if (lat == null || lng == null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) {
    return { ok: false, code: "OUT_OF_AREA", message: "Bạn đang ở ngoài khu vực cho phép" };
  }
  const dist = haversineDistance(Number(lat), Number(lng), STORE_LOCATION.store_latitude, STORE_LOCATION.store_longitude);
  if (dist > STORE_LOCATION.allowed_radius_meters) {
    return { ok: false, code: "OUT_OF_AREA", message: "Bạn đang ở ngoài khu vực cho phép" };
  }

  const record = {
    id: "attendance-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
    employee_id: user.employeeId ?? user.id ?? "staff",
    employee_email: userEmail(user),
    shift_id: shift.id,
    shift: normalizedShift,
    check_in_at: now.toISOString(),
    check_out_at: null,
    total_working_minutes: null,
    status: "checked_in",
    check_in_location: { latitude: Number(lat), longitude: Number(lng) },
  };
  saveRecords([...records, record]);
  notify(user, "check_in", record);
  syncToDb(user, normalizedShift, "in", now);

  const serverTime = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return { ok: true, serverTime, workedMinutes: null, ...record, id: record.id };
}

// MOCK: thay bằng backend thật (US24 - Check-out hợp đồng chuẩn)
export function createMockCheckOut(data) {
  const user = currentUser();
  const shiftId = data?.shift_id ?? data?.shiftId;
  const lat = data?.latitude ?? data?.location?.latitude;
  const lng = data?.longitude ?? data?.location?.longitude;

  // 1. Kiểm tra có ca của chính nhân viên trong ngày (NO_SHIFT)
  const scheduleShifts = todaySchedule();
  if (scheduleShifts.length === 0 && !shiftId) {
    return { ok: false, code: "NO_SHIFT", message: "Hôm nay bạn không có ca làm việc" };
  }

  // 2. Kiểm tra chưa check-in hoặc đã check-out (NOT_CHECKED_IN / ALREADY_CHECKED_OUT)
  const records = readRecords();
  const index = records.findIndex(
    (r) => r.employee_email === userEmail(user) && (!shiftId || String(r.shift_id) === String(shiftId))
  );
  if (index < 0 || !records[index]?.check_in_at) {
    return { ok: false, code: "NOT_CHECKED_IN", message: "Bạn cần check-in trước khi check-out." };
  }
  if (records[index].check_out_at) {
    return { ok: false, code: "ALREADY_CHECKED_OUT", message: "Bạn đã check-out cho ca này rồi." };
  }

  // 3. Khung giờ: sau khi đã check-in (hợp lệ)

  // 4. Khoảng cách đến cửa hàng không vượt bán kính (OUT_OF_AREA)
  if (lat == null || lng == null || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))) {
    return { ok: false, code: "OUT_OF_AREA", message: "Bạn đang ở ngoài khu vực cho phép" };
  }
  const dist = haversineDistance(Number(lat), Number(lng), STORE_LOCATION.store_latitude, STORE_LOCATION.store_longitude);
  if (dist > STORE_LOCATION.allowed_radius_meters) {
    return { ok: false, code: "OUT_OF_AREA", message: "Bạn đang ở ngoài khu vực cho phép" };
  }

  const now = getNow();
  const checkInAt = new Date(records[index].check_in_at);
  const workedMinutes = Math.max(0, Math.round((now - checkInAt) / 60000));
  const updated = {
    ...records[index],
    check_out_at: now.toISOString(),
    total_working_minutes: workedMinutes,
    status: "completed",
    check_out_location: { latitude: Number(lat), longitude: Number(lng) },
  };
  records[index] = updated;
  saveRecords(records);
  notify(user, "check_out", updated);
  syncToDb(user, updated.shift, "out", now);

  const serverTime = now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return { ok: true, serverTime, workedMinutes, ...updated, id: updated.id };
}

// -----------------------------------------------------------------------------
// MOCK: thay bằng backend thật - CÁC HÀM GIẢI TRÌNH CHẤM CÔNG (US24 Extension)
// -----------------------------------------------------------------------------
const toMin = (t) => {
  if (!t) return 0;
  const [h = 0, m = 0] = String(t).slice(0, 5).split(":").map(Number);
  return h * 60 + m;
};
const fmtMin = (m) => (m == null ? "—" : `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`);
const span = (a, b) => `${a == null ? "—" : fmtMin(a)} - ${b == null ? "—" : fmtMin(b)}`;
const stamp = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

// MOCK: Gửi đơn giải trình chấm công (Staff)
export function submitExplanation({ shiftId, proposedIn, proposedOut, reason }) {
  const user = currentUser();
  const empId = user.employeeId || user.id || "NV001";
  if (!reason || !reason.trim()) {
    return { ok: false, code: "REASON_REQUIRED", message: "Vui lòng nhập lý do giải trình." };
  }
  if (!proposedIn || !proposedOut || toMin(proposedOut) <= toMin(proposedIn)) {
    return { ok: false, code: "INVALID_TIME", message: "Giờ ra đề nghị phải sau giờ vào đề nghị." };
  }

  const db = loadDb();
  if (!db.explanations) db.explanations = [];

  // Tìm ca trong db.attendance hoặc schedule
  let target = (db.attendance || []).find((a) => (a.id === shiftId || a.shiftId === shiftId) && a.employeeId === empId);
  if (!target) {
    const records = getMockAttendance();
    target = records.find((r) => String(r.id) === String(shiftId) || String(r.shift_id) === String(shiftId));
  }

  const targetDate = target?.iso || target?.date || target?.shift?.date;
  if (targetDate && isPeriodLocked(targetDate)) {
    return { ok: false, code: "PERIOD_LOCKED", message: "Bản ghi thuộc kỳ lương đã chốt, không thể giải trình." };
  }

  // Kiểm tra điều kiện: chỉ ca Missing-Checkout hoặc Absent đã kết thúc
  const rawStatus = String(target?.status || "").toLowerCase();
  const isMissingCheckout = rawStatus === "missing_checkout" || rawStatus === "missing-checkout" || rawStatus === "missing_check_out";
  const isAbsent = rawStatus === "absent" || (!target?.checkIn && !target?.check_in_at);
  if (!isMissingCheckout && !isAbsent) {
    return { ok: false, code: "NOT_ELIGIBLE", message: "Ca không đủ điều kiện gửi giải trình (chỉ ca quên check-in hoặc quên check-out đã kết thúc)." };
  }

  // Kiểm tra trùng giải trình đang chờ duyệt
  const hasPending = db.explanations.some(
    (e) => (e.shiftId === shiftId || e.attendanceId === target?.id) && e.status === "pending"
  );
  if (hasPending) {
    return { ok: false, code: "DUPLICATE_PENDING", message: "Ca này đã có giải trình đang chờ Quản lý duyệt." };
  }

  const record = {
    id: "exp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    shiftId: shiftId || target?.id,
    attendanceId: target?.id || shiftId,
    employeeId: empId,
    employeeName: user.name || "Nhân viên",
    date: targetDate || new Date().toISOString().slice(0, 10),
    shiftName: target?.shiftName || target?.shift?.shift_name || "Sáng",
    scheduled: target?.scheduled || `${target?.startTime || "08:00"} – ${target?.endTime || "16:30"}`,
    issueType: isAbsent ? "missing_checkin" : "missing_checkout",
    proposedIn,
    proposedOut,
    reason: reason.trim(),
    createdAt: new Date().toISOString(),
    status: "pending",
    rejectReason: null,
  };

  db.explanations.push(record);
  addNotification({
    recipientUserId: "manager",
    title: "Giải trình chấm công mới",
    message: `Nhân viên ${user.name || empId} đã gửi giải trình cho ca ${record.shiftName} ngày ${record.date}.`,
    type: "attendance_explanation",
    link: "/manager/attendance",
  });
  saveDb();
  notifyListeners();
  return { ok: true, record };
}

// MOCK: Danh sách giải trình của Staff
export function listMyExplanations() {
  const user = currentUser();
  const empId = user.employeeId || user.id || "NV001";
  const db = loadDb();
  const list = (db.explanations || []).filter((e) => e.employeeId === empId);
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// MOCK: Hủy đơn giải trình (khi Chờ duyệt)
export function cancelExplanation(id) {
  const user = currentUser();
  const empId = user.employeeId || user.id || "NV001";
  const db = loadDb();
  const exp = (db.explanations || []).find((e) => e.id === id);
  if (!exp || exp.employeeId !== empId) {
    return { ok: false, code: "NOT_FOUND", message: "Không tìm thấy giải trình." };
  }
  if (exp.status !== "pending") {
    return { ok: false, code: "NOT_PENDING", message: "Chỉ có thể hủy giải trình đang Chờ duyệt." };
  }
  exp.status = "cancelled";
  exp.cancelledAt = new Date().toISOString();
  saveDb();
  notifyListeners();
  return { ok: true };
}

// MOCK: Danh sách giải trình cho Manager
export function listExplanationsForManager({ status } = {}) {
  const db = loadDb();
  let list = db.explanations || [];
  if (status && status !== "all") {
    list = list.filter((e) => e.status === status);
  }
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// MOCK: Quản lý Duyệt giải trình (US26 - áp dụng vào bản ghi)
export function approveExplanation(id, { inTime, outTime, note } = {}) {
  const user = currentUser();
  const db = loadDb();
  const exp = (db.explanations || []).find((e) => e.id === id);
  if (!exp) return { ok: false, code: "NOT_FOUND", message: "Không tìm thấy giải trình." };
  if (isPeriodLocked(exp.date)) return { ok: false, code: "PERIOD_LOCKED", message: "Kỳ lương đã chốt, không thể điều chỉnh." };

  const effectiveIn = inTime || exp.proposedIn;
  const effectiveOut = outTime || exp.proposedOut;
  const inMin = toMin(effectiveIn);
  const outMin = toMin(effectiveOut);

  if (outMin <= inMin) {
    return { ok: false, code: "INVALID_TIME", message: "Giờ ra phải sau giờ vào." };
  }

  // Tìm bản ghi trong db.attendance
  let target = (db.attendance || []).find((a) => a.id === exp.attendanceId || (a.employeeId === exp.employeeId && a.iso === exp.date && a.shiftName === exp.shiftName));
  if (!target) {
    target = {
      id: exp.attendanceId || `${exp.employeeId}_${exp.date}_${exp.shiftName}`,
      employeeId: exp.employeeId,
      iso: exp.date,
      shiftName: exp.shiftName,
      status: "completed",
    };
    if (!db.attendance) db.attendance = [];
    db.attendance.push(target);
  }

  const prevIn = target.checkInMin;
  const prevOut = target.checkOutMin;
  if (!target.originalCheckIn && prevIn != null) target.originalCheckIn = fmtMin(prevIn);
  if (!target.originalCheckOut && prevOut != null) target.originalCheckOut = fmtMin(prevOut);

  target.checkInMin = inMin;
  target.checkOutMin = outMin;
  target.checkIn = effectiveIn;
  target.checkOut = effectiveOut;
  target.adjusted = true;
  target.status = "completed";

  if (!target.adjustmentHistory) target.adjustmentHistory = [];
  target.adjustmentHistory.push({
    at: stamp(),
    by: user.name || "Quản lý",
    reason: note || exp.reason,
    before: span(prevIn, prevOut),
    after: span(inMin, outMin),
    inBefore: prevIn != null ? fmtMin(prevIn) : "—",
    outBefore: prevOut != null ? fmtMin(prevOut) : "—",
    inAfter: effectiveIn,
    outAfter: effectiveOut,
    explanationId: exp.id,
    source: "explanation",
  });

  exp.status = "approved";
  exp.approvedAt = new Date().toISOString();
  exp.approvedBy = user.name || "Quản lý";
  exp.appliedIn = effectiveIn;
  exp.appliedOut = effectiveOut;

  addNotification({
    recipientUserId: exp.employeeId,
    title: "Giải trình chấm công đã được duyệt",
    message: `Quản lý đã duyệt giải trình ca ${exp.shiftName} ngày ${exp.date}. Giờ làm: ${effectiveIn} – ${effectiveOut}.`,
    type: "attendance_explanation_approved",
    link: "/employees/attendance",
  });
  saveDb();
  notifyListeners();
  return { ok: true, record: exp };
}

// MOCK: Quản lý Từ chối giải trình
export function rejectExplanation(id, { reason } = {}) {
  if (!reason || !reason.trim()) {
    return { ok: false, code: "REASON_REQUIRED", message: "Vui lòng nhập lý do từ chối." };
  }
  const user = currentUser();
  const db = loadDb();
  const exp = (db.explanations || []).find((e) => e.id === id);
  if (!exp) return { ok: false, code: "NOT_FOUND", message: "Không tìm thấy giải trình." };
  if (isPeriodLocked(exp.date)) return { ok: false, code: "PERIOD_LOCKED", message: "Kỳ lương đã chốt." };

  exp.status = "rejected";
  exp.rejectReason = reason.trim();
  exp.rejectedAt = new Date().toISOString();
  exp.rejectedBy = user.name || "Quản lý";

  addNotification({
    recipientUserId: exp.employeeId,
    title: "Giải trình chấm công bị từ chối",
    message: `Quản lý đã từ chối giải trình ca ${exp.shiftName} ngày ${exp.date}. Lý do: ${reason.trim()}`,
    type: "attendance_explanation_rejected",
    link: "/employees/attendance",
  });
  saveDb();
  notifyListeners();
  return { ok: true, record: exp };
}

// MOCK: Điều chỉnh chấm công độc lập của Quản lý (US26) bổ sung đầy đủ trường
export function adjustMockAttendance(id, { checkIn, checkOut, reason, modifier } = {}) {
  const user = currentUser();
  const db = loadDb();
  const record = (db.attendance || []).find((s) => s.id === id);
  if (!record) throw new Error("Không tìm thấy bản ghi chấm công.");
  if (record.iso && isPeriodLocked(record.iso)) {
    throw new Error("Bản ghi thuộc kỳ lương đã chốt, không thể điều chỉnh.");
  }
  if (!checkIn || !checkOut) throw new Error("Vui lòng nhập đủ giờ check-in và check-out.");
  if (!reason || !reason.trim()) throw new Error("Vui lòng nhập lý do điều chỉnh.");

  const inMin = toMin(checkIn);
  const outMin = toMin(checkOut);
  if (outMin <= inMin) throw new Error("Giờ check-out phải sau giờ check-in.");

  const prevIn = record.checkInMin;
  const prevOut = record.checkOutMin;
  if (!record.originalCheckIn && prevIn != null) record.originalCheckIn = fmtMin(prevIn);
  if (!record.originalCheckOut && prevOut != null) record.originalCheckOut = fmtMin(prevOut);

  record.checkInMin = inMin;
  record.checkOutMin = outMin;
  record.checkIn = checkIn;
  record.checkOut = checkOut;
  record.adjusted = true;
  record.status = "completed";

  if (!record.adjustmentHistory) record.adjustmentHistory = [];
  record.adjustmentHistory.push({
    at: stamp(),
    by: modifier || user.name || "Quản lý",
    reason: reason.trim(),
    before: span(prevIn, prevOut),
    after: span(inMin, outMin),
    inBefore: prevIn != null ? fmtMin(prevIn) : "—",
    outBefore: prevOut != null ? fmtMin(prevOut) : "—",
    inAfter: checkIn,
    outAfter: checkOut,
    source: "manager",
  });

  saveDb();
  notifyListeners();
  return record;
}

// MOCK: Lấy toàn bộ lịch sử chỉnh sửa chi tiết của 1 bản ghi
export function getAttendanceRecordHistory(id) {
  const db = loadDb();
  const record = (db.attendance || []).find((s) => s.id === id);
  if (!record) return [];
  const history = [...(record.adjustmentHistory || [])].reverse();
  return history;
}

