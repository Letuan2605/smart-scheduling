import { getMockMySchedule } from "./mySchedule.js";
import { checkLocationWithinRadius, getDefaultAttendanceConfig } from "../utils/attendance.js";

const ATTENDANCE_KEY = "smart-scheduling.mock-attendance.v1";
const NOTIFICATIONS_KEY = "smart-scheduling.mock-notifications.v1";

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") ?? {};
  } catch {
    return {};
  }
}

function userEmail(user = currentUser()) {
  return user.email || ("staff-" + (user.id ?? "mock") + "@smart-scheduling.local");
}

function readRecords() {
  try {
    const value = JSON.parse(localStorage.getItem(ATTENDANCE_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(records));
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
  const now = new Date();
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

function validateLocation(location) {
  if (!location || !Number.isFinite(Number(location.latitude)) || !Number.isFinite(Number(location.longitude))) {
    throw new Error("Không lấy được vị trí hiện tại. Hãy bật quyền vị trí cho trình duyệt rồi thử lại.");
  }
  const result = checkLocationWithinRadius(location, getDefaultAttendanceConfig());
  if (!result.allowed) throw new Error("Bạn đang ở ngoài khu vực cho phép");
}

export function getMockAttendanceConfig() {
  return getDefaultAttendanceConfig();
}

export function getMockAttendance() {
  const user = currentUser();
  const now = new Date();
  let records = readRecords();
  let changed = false;
  records = records.map((record) => {
    if (record.employee_email !== userEmail(user) || record.check_out_at || record.status === "missing_checkout") return record;
    if (getShiftEnd(record.shift) > now) return record;
    changed = true;
    return { ...record, status: "missing_checkout" };
  });
  if (changed) saveRecords(records);
  return records
    .filter((record) => record.employee_email === userEmail(user))
    .sort((a, b) => new Date(b.shift.date) - new Date(a.shift.date) || new Date(b.check_in_at) - new Date(a.check_in_at));
}

export function createMockCheckIn(data) {
  const user = currentUser();
  const shift = todaySchedule().find((item) => String(item.id) === String(data.shift_id));
  if (!shift) throw new Error("Chỉ được chấm công cho ca Official của bạn trong ngày hôm nay.");
  validateLocation(data.location);

  const now = new Date();
  const normalizedShift = normalizeShift(shift);
  const startsAt = parseDateTime(normalizedShift.date, normalizedShift.start_time);
  const endsAt = getShiftEnd(normalizedShift);
  const minutes = getDefaultAttendanceConfig().check_in_window_minutes;
  const windowStart = new Date(startsAt.getTime() - minutes * 60000);
  if (now < windowStart || now > endsAt) throw new Error("Check-in chỉ được thực hiện từ " + minutes + " phút trước giờ bắt đầu đến hết ca.");

  const records = readRecords();
  const existing = records.find((record) => record.employee_email === userEmail(user) && String(record.shift_id) === String(shift.id));
  if (existing) throw new Error("Bạn đã check-in cho ca này rồi.");

  const record = {
    id: "attendance-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
    employee_id: user.id ?? "staff",
    employee_email: userEmail(user),
    shift_id: shift.id,
    shift: normalizedShift,
    check_in_at: now.toISOString(),
    check_out_at: null,
    total_working_minutes: null,
    status: "checked_in",
    check_in_location: data.location,
  };
  saveRecords([...records, record]);
  notify(user, "check_in", record);
  return record;
}

export function createMockCheckOut(data) {
  const user = currentUser();
  validateLocation(data.location);
  const records = readRecords();
  const index = records.findIndex((record) => record.employee_email === userEmail(user) && String(record.shift_id) === String(data.shift_id));
  if (index < 0 || !records[index].check_in_at) throw new Error("Bạn cần check-in trước khi check-out.");
  if (records[index].check_out_at) throw new Error("Bạn đã check-out cho ca này rồi.");

  const now = new Date();
  const checkInAt = new Date(records[index].check_in_at);
  const updated = {
    ...records[index],
    check_out_at: now.toISOString(),
    total_working_minutes: Math.max(0, Math.round((now - checkInAt) / 60000)),
    status: "completed",
    check_out_location: data.location,
  };
  records[index] = updated;
  saveRecords(records);
  notify(user, "check_out", updated);
  return updated;
}
