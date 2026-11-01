// =============================================================================
// File: src/services/scheduleService.js
// Tầng: Dịch vụ dữ liệu (Service / Schedule)
// Nghiệp vụ: Lịch làm việc tuần (Manager - US11, US12) & Xem lịch cá nhân (Staff - US13)
// =============================================================================

import {
  employeeRoster,
  getEmployeeById,
  getWeekDays,
  getCurrentWeekLabel,
  initialDays,
  initialShiftDemands,
  initialConstraints,
  DAILY_SHIFT_REQUIREMENTS,
  generateInitialSchedules,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getFutureShiftsForEmployee,
  freeFutureShiftsForEmployee,
  restoreEmployeeShiftInSchedule,
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
  mockMySchedule,
} from "../mocks/scheduleMock.js";
import { WEEKLY_PATTERN } from "../mocks/workHoursMock.js";
import { mondayOf, addDays, toISO, toVN, startOfDay, getNow } from "../lib/dateUtils.js";
import { calculateScheduleStats } from "../lib/shiftColors.js";
import { getCurrentUser } from "./authService.js";

export {
  calculateScheduleStats,
  employeeRoster,
  getEmployeeById,
  getWeekDays,
  getCurrentWeekLabel,
  initialDays,
  initialShiftDemands,
  initialConstraints,
  DAILY_SHIFT_REQUIREMENTS,
  generateInitialSchedules,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getFutureShiftsForEmployee,
  freeFutureShiftsForEmployee,
  restoreEmployeeShiftInSchedule,
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
  WEEKLY_PATTERN,
  mondayOf,
  addDays,
  toISO,
  toVN,
  getNow,
};

const delay = (ms = 100) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lấy toàn bộ dữ liệu bảng lịch làm việc tuần (Manager) */
export async function getScheduleBoard(weekKey) {
  await delay(100);
  const schedules = getSavedSchedules();
  return {
    weekKey: weekKey || WEEK_LABEL,
    schedules,
    employees: employeeRoster,
    days: initialDays,
    demands: initialShiftDemands,
    constraints: initialConstraints,
  };
}

/** Lưu bản nháp lịch làm việc tuần */
export async function saveScheduleDraft(schedules, weekMonday = null) {
  // BACKEND: Lưu bản nháp lịch phân ca tuần vào bảng schedules với status = DRAFT
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền lưu bản nháp lịch làm việc.");
  }
  await delay(100);
  saveSchedules(schedules, weekMonday);
  return { ok: true, schedules };
}

/** Công bố lịch làm việc chính thức (Official) */
export async function publishSchedule(schedules, weekMonday = null) {
  // BACKEND: Chuyển trạng thái lịch tuần thành OFFICIAL/PUBLISHED, gửi thông báo push/email tới toàn bộ nhân viên có ca làm
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền công bố lịch làm việc.");
  }
  await delay(100);
  confirmSchedule(schedules, weekMonday);
  return { ok: true, status: "OFFICIAL", schedules };
}

/** Lắng nghe thay đổi dữ liệu lịch làm việc (No-op sau khi gỡ db.js) */
export const subscribeSchedule = () => () => {};

// ---------- API giả lập tương thích ----------
export const generateSchedule = async () => {
  // BACKEND: Chạy thuật toán lập lịch tối ưu (Constraint Programming / OR-Tools) trên máy chủ
  await delay(200);
  return { ok: true, schedules: getSavedSchedules() };
};



export const getSchedule = async (params) => {
  return getScheduleBoard(params?.weekMonday);
};

export const updateShift = async (id, data) => {
  // BACKEND: Cập nhật phân công ca trong bảng schedules
  return { id, ...data };
};

export const applySchedule = async (data) => {
  // BACKEND: Áp dụng lịch tự động vào lịch tuần
  return { ok: true, ...data };
};

/**
 * Chuyển đổi một ca làm việc thành định dạng Event chuẩn của FullCalendar
 */
export function shiftToCalendarEvent(shift) {
  const [sh, sm] = (shift.startTime || "06:00").split(":");
  const [eh, em] = (shift.endTime || "12:00").split(":");
  const start = `${shift.date}T${sh.padStart(2, "0")}:${sm.padStart(2, "0")}:00`;
  const end = `${shift.date}T${eh.padStart(2, "0")}:${em.padStart(2, "0")}:00`;

  return {
    id: shift.id,
    title: `Ca ${shift.shiftName}: ${shift.startTime} – ${shift.endTime}`,
    start,
    end,
    backgroundColor: "transparent",
    borderColor: "transparent",
    extendedProps: {
      ...shift,
      isLeave: false,
    },
  };
}

/**
 * Chuyển đổi một đơn nghỉ phép đã duyệt thành Event của FullCalendar
 */
export function leaveToCalendarEvent(leave) {
  return [
    {
      id: `leave_bg_${leave.id}`,
      title: "Nghỉ phép",
      start: leave.isoDate,
      allDay: true,
      display: "background",
      backgroundColor: "#F5F3FF",
      extendedProps: {
        isLeave: true,
        isBackground: true,
        ...leave,
      },
    },
    {
      id: `leave_item_${leave.id}`,
      title: "🏖️ Nghỉ phép",
      start: leave.isoDate,
      allDay: true,
      backgroundColor: "#EDE9FE",
      borderColor: "#DDD6FE",
      textColor: "#6B21A8",
      extendedProps: {
        isLeave: true,
        ...leave,
      },
    },
  ];
}

/**
 * Lấy lịch làm việc của nhân viên đăng nhập (US13 - Staff)
 */
export async function getMySchedule({ week_start, employeeId, currentUserId } = {}) {
  if (
    currentUserId &&
    currentUserId !== employeeId &&
    !String(currentUserId).startsWith("QL") &&
    currentUserId !== "manager"
  ) {
    throw new Error("Không đủ quyền truy cập lịch của nhân viên khác.");
  }

  await delay(100);
  const now = getNow();
  const currentMonday = mondayOf(startOfDay(now));
  const currentMondayIso = toISO(currentMonday);
  const targetMondayIso = week_start || currentMondayIso;

  const published = isScheduleConfirmed(targetMondayIso);

  return {
    ...mockMySchedule,
    weekStart: targetMondayIso,
    published,
  };
}

export default {
  getScheduleBoard,
  saveScheduleDraft,
  publishSchedule,
  subscribeSchedule,
  generateSchedule,
  getSchedule,
  updateShift,
  applySchedule,
  shiftToCalendarEvent,
  leaveToCalendarEvent,
  getMySchedule,
  calculateScheduleStats,
  employeeRoster,
  getEmployeeById,
  getWeekDays,
  getCurrentWeekLabel,
  initialDays,
  initialShiftDemands,
  initialConstraints,
  DAILY_SHIFT_REQUIREMENTS,
  generateInitialSchedules,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getFutureShiftsForEmployee,
  freeFutureShiftsForEmployee,
  restoreEmployeeShiftInSchedule,
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
  WEEKLY_PATTERN,
  mondayOf,
  addDays,
  toISO,
  toVN,
  getNow,
};
