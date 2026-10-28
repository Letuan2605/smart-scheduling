/**
 * File: src/services/availabilityService.js
 * Tầng: Dịch vụ dữ liệu (Service / Availability)
 * Nghiệp vụ: Đăng ký lịch rảnh/bận hằng tuần (Staff - US08) & Tổng hợp khả năng làm việc (Manager - US09)
 */
import httpClient from "./httpClient.js";
import {
  loadDb,
  getNow,
  getShiftConfig,
  getWeeklyAvailability as dbGetWeeklyAvailability,
  isEmployeeAvailable,
  saveStaffAvailability,
  dbSubscribe,
} from "../mocks/db.js";
import { mondayOf, addDays, toISO, toVN, startOfDay } from "../mocks/workHoursMock.js";

export { isEmployeeAvailable, addDays, toISO };

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

/**
 * Tính toán deadline đăng ký cho một tuần: Thứ Sáu trước tuần đó lúc 23:59:59
 */
export function calculateDeadline(weekMondayIso) {
  const [y, m, d] = weekMondayIso.split("-").map(Number);
  const monday = new Date(y, m - 1, d);
  const deadline = addDays(monday, -3); // Thứ Sáu trước tuần áp dụng
  deadline.setHours(23, 59, 59, 999);
  return deadline;
}

/**
 * Lấy thông tin đăng ký lịch rảnh của nhân viên cho một tuần (US08 - Staff)
 * @param {object} params { weekMonday, employeeId }
 */
export async function getMyAvailability({ weekMonday, employeeId }) {
  if (!USE_MOCK) {
    return httpClient.get("/availability", { params: { weekMonday, employeeId } }).then((r) => r.data);
  }

  const now = getNow();
  let targetMondayIso = weekMonday;

  if (!targetMondayIso) {
    const curMon = mondayOf(startOfDay(now));
    const nextMon = addDays(curMon, 7);
    targetMondayIso = toISO(nextMon);
  }

  const [y, m, d] = targetMondayIso.split("-").map(Number);
  const targetMonday = new Date(y, m - 1, d);
  const deadline = calculateDeadline(targetMondayIso);
  const isPastDeadline = now.getTime() > deadline.getTime();

  const db = loadDb();
  const shiftConfig = getShiftConfig();
  const shifts = (shiftConfig?.shifts || [
    { id: "morning", name: "Sáng", startTime: "06:00", endTime: "14:00" },
    { id: "afternoon", name: "Chiều", startTime: "14:00", endTime: "22:00" },
    { id: "evening", name: "Tối", startTime: "22:00", endTime: "06:00" },
  ]).filter((s) => s.active !== false);

  const days = DAY_NAMES.map((name, i) => {
    const dateObj = addDays(targetMonday, i);
    const dateIso = toISO(dateObj);
    return {
      dayIndex: i,
      dayName: name,
      dateIso,
      dateVn: toVN(dateIso).slice(0, 5), // 'dd/mm'
    };
  });

  const record = (db.availabilities || []).find(
    (a) => a.employeeId === employeeId && a.weekMonday === targetMondayIso
  );

  const sunday = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sunday))}`;

  return {
    weekMonday: targetMondayIso,
    weekLabel,
    deadlineAt: deadline.toISOString(),
    isPastDeadline,
    isLocked: isPastDeadline,
    submittedAt: record?.submittedAt || null,
    slots: record?.slots || {},
    shifts,
    days,
  };
}

/**
 * Lưu đăng ký lịch rảnh của nhân viên cho một tuần (US08 - Staff)
 * @param {object} payload { employeeId, weekMonday, slots }
 */
export async function saveMyAvailability({ employeeId, weekMonday, slots }) {
  if (!USE_MOCK) {
    return httpClient.put("/availability", { employeeId, weekMonday, slots }).then((r) => r.data);
  }

  if (!employeeId) {
    throw new Error("Không xác định được danh tính nhân viên.");
  }
  if (!weekMonday) {
    throw new Error("Chưa chọn tuần làm việc.");
  }

  const now = getNow();
  const deadline = calculateDeadline(weekMonday);
  if (now.getTime() > deadline.getTime()) {
    throw new Error("Đã hết hạn đăng ký cho tuần này (Hạn chót: 23:59:59 Thứ Sáu trước tuần làm việc).");
  }

  const record = saveStaffAvailability(employeeId, weekMonday, slots);
  return record;
}

/**
 * Lấy tổng hợp khả năng làm việc của toàn bộ nhân viên theo tuần cho Manager (US09)
 */
export function getWeeklyStaffAvailability(weekMondayIso) {
  return dbGetWeeklyAvailability(weekMondayIso);
}

/**
 * Đăng ký nhận thông báo khi dữ liệu trong db.js thay đổi (pub/sub)
 */
export function subscribeAvailability(listener) {
  return dbSubscribe(listener);
}
