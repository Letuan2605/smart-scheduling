// =============================================================================
// FILE NÀY LÀM GÌ: Dữ liệu giả lập chấm công SSOT (Mock / Attendance - US24, US25, US26)
// Tầng: Mock Data
// =============================================================================

import { getMockMySchedule } from "./mySchedule.js";
import { getDefaultAttendanceConfig } from "../utils/attendance.js";
import {
  STATUSES,
  buildAttendance as dbBuildAttendance,
  adjustAttendance as dbAdjustAttendance,
  getShiftHistory,
  isPeriodLocked,
  loadDb,
  saveDb,
  notifyListeners,
  addNotification,
} from "./db.js";
import { getNow } from "./dateUtils.js";

export { STATUSES };

export function buildAttendance(params) {
  return dbBuildAttendance(params);
}

export function adjustRecord(id, payload) {
  return dbAdjustAttendance(id, payload);
}

export const recordHistory = (id) => getShiftHistory(id);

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

const STORE_LOCATION = getDefaultAttendanceConfig();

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

  let localRecords = readRecords().filter((r) => r.employee_email === userEm);
  let changed = false;
  localRecords = localRecords.map((record) => {
    if (record.check_out_at || record.status === "missing_checkout") return record;
    if (getShiftEnd(record.shift) > now) return record;
    changed = true;
    return { ...record, status: "missing_checkout" };
  });
  if (changed) saveRecords(localRecords);

  const map = new Map();
  dbRecords.forEach((r) => {
    map.set(`${r.shift?.date}_${r.shift?.shift_name}`, r);
  });
  localRecords.forEach((r) => {
    const key = `${r.shift?.date}_${r.shift?.shift_name}`;
    const existing = map.get(key);
    if (!existing || (r.check_out_at && !existing.check_out_at)) {
      map.set(key, r);
    }
  });

  return Array.from(map.values()).sort((a, b) => {
    const dateA = a.shift?.date || "";
    const dateB = b.shift?.date || "";
    if (dateA !== dateB) return dateB.localeCompare(dateA);
    const startA = a.shift?.start_time || "";
    const startB = b.shift?.start_time || "";
    return startB.localeCompare(startA);
  });
}

export function createMockCheckIn({ shift_id, shift, latitude, longitude, photo_url }) {
  const user = currentUser();
  const shifts = todaySchedule();
  const rawShift = shift ?? shifts.find((item) => String(item.id) === String(shift_id)) ?? shifts[0];
  if (!rawShift) throw new Error("Không tìm thấy ca làm việc hôm nay để check-in.");

  const now = getNow();
  const normalizedShift = normalizeShift(rawShift);
  const start = parseDateTime(normalizedShift.date, normalizedShift.start_time);

  const records = readRecords();
  const existing = records.find(
    (item) => item.employee_email === userEmail(user) && String(item.shift_id) === String(normalizedShift.id)
  );

  if (existing?.check_in_at) throw new Error("Ca làm việc này đã được check-in trước đó.");

  const startDiffMinutes = Math.round((now.getTime() - start.getTime()) / 60000);
  const earlyCheckInMinutes = Math.max(0, -startDiffMinutes);
  const lateMinutes = Math.max(0, startDiffMinutes);
  const isLate = lateMinutes > STORE_LOCATION.grace_period_minutes;

  const record = {
    id: "att-" + Date.now(),
    employee_id: user.id ?? "mock",
    employee_email: userEmail(user),
    shift_id: normalizedShift.id,
    shift: normalizedShift,
    check_in_at: now.toISOString(),
    check_out_at: null,
    total_working_minutes: null,
    status: isLate ? "late" : "completed",
    is_late: isLate,
    late_minutes: lateMinutes,
    early_check_in_minutes: earlyCheckInMinutes,
    early_minutes: 0,
    check_in_location: { latitude, longitude, distance_meters: 10 },
    check_out_location: null,
    photo_url: photo_url ?? null,
  };

  records.unshift(record);
  saveRecords(records);
  syncToDb(user, normalizedShift, "in", now);
  notify(user, "check_in", record);
  return record;
}

export function createMockCheckOut({ shift_id, latitude, longitude }) {
  const user = currentUser();
  const records = readRecords();
  const record = records.find(
    (item) =>
      item.employee_email === userEmail(user) &&
      (!shift_id || String(item.shift_id) === String(shift_id)) &&
      !item.check_out_at
  );

  if (!record) throw new Error("Chưa có lượt check-in hợp lệ để check-out.");

  const now = getNow();
  const checkInAt = new Date(record.check_in_at);
  const totalWorkingMinutes = Math.max(1, Math.round((now.getTime() - checkInAt.getTime()) / 60000));
  const end = getShiftEnd(record.shift);
  const earlyMinutes = Math.max(0, Math.round((end.getTime() - now.getTime()) / 60000));
  const isEarly = earlyMinutes > STORE_LOCATION.grace_period_minutes;

  record.check_out_at = now.toISOString();
  record.total_working_minutes = totalWorkingMinutes;
  record.early_minutes = earlyMinutes;
  record.is_early_departure = isEarly;
  record.status = record.is_late ? "late" : isEarly ? "early_departure" : "completed";
  record.check_out_location = { latitude, longitude, distance_meters: 10 };

  saveRecords(records);
  syncToDb(user, record.shift, "out", now);
  notify(user, "check_out", record);
  return record;
}

function toMin(timeStr) {
  if (!timeStr) return null;
  const [h, m] = String(timeStr).slice(0, 5).split(":").map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
}

function fmtMin(min) {
  if (min == null) return "—";
  const h = String(Math.floor(min / 60)).padStart(2, "0");
  const m = String(min % 60).padStart(2, "0");
  return `${h}:${m}`;
}

function stamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function span(inMin, outMin) {
  if (inMin == null && outMin == null) return "Chưa có";
  return `${fmtMin(inMin)} – ${fmtMin(outMin)}`;
}

// Staff gửi giải trình chấm công
export function submitExplanation({
  shiftId,
  attendanceId,
  date,
  shiftName,
  employeeId,
  employeeName,
  proposedIn,
  proposedOut,
  reason,
  issue,
}) {
  const user = currentUser();
  const empId = employeeId || user.employeeId || user.id || "NV001";
  const empName = employeeName || user.name || "Nhân viên";
  const db = loadDb();
  if (!db.explanations) db.explanations = [];

  const existingPending = db.explanations.find(
    (e) => (e.shiftId === shiftId || e.attendanceId === (attendanceId || shiftId)) && e.status === "pending"
  );
  if (existingPending) {
    return { ok: false, code: "EXPLANATION_EXISTS", message: "Ca làm việc này đã có đơn giải trình đang chờ duyệt." };
  }

  const record = {
    id: "exp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
    shiftId: shiftId || attendanceId,
    attendanceId: attendanceId || shiftId,
    employeeId: empId,
    employeeName: empName,
    date: date || new Date().toISOString().slice(0, 10),
    shiftName: shiftName || "Ca làm việc",
    scheduled: "08:00 – 16:30",
    issueType: issue || "missing_checkin",
    proposedIn: proposedIn || "08:00",
    proposedOut: proposedOut || "16:30",
    reason: reason || "",
    createdAt: new Date().toISOString(),
    status: "pending",
    rejectReason: null,
  };

  db.explanations.unshift(record);

  addNotification({
    recipientUserId: "manager",
    title: "Giải trình chấm công mới",
    message: `${empName} đã gửi giải trình cho ca ${record.shiftName} ngày ${record.date}.`,
    type: "attendance_explanation_submitted",
    link: "/manager/attendance",
  });

  saveDb();
  notifyListeners();
  return { ok: true, record };
}

export function listMyExplanations() {
  const user = currentUser();
  const empId = user.employeeId || user.id || "NV001";
  const db = loadDb();
  const list = (db.explanations || []).filter((e) => e.employeeId === empId);
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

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

export function listExplanationsForManager({ status } = {}) {
  const db = loadDb();
  let list = db.explanations || [];
  if (status && status !== "all") {
    list = list.filter((e) => e.status === status);
  }
  return [...list].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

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

export function getAttendanceRecordHistory(id) {
  const db = loadDb();
  const record = (db.attendance || []).find((s) => s.id === id);
  if (!record) return [];
  return [...(record.adjustmentHistory || [])].reverse();
}