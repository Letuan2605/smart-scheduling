// Service cho màn Tạo lịch tự động (US11, US12) và Lịch đã tạo.
// Tập trung toàn bộ thao tác dữ liệu, tương tác Mock & API chuẩn hóa.
import httpClient from "./httpClient.js";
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
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
} from "../mocks/scheduleMock.js";
import { WEEKLY_PATTERN } from "../mocks/workHoursMock.js";
import { subscribe as dbSubscribe } from "../mocks/db.js";
import { getMockMySchedule } from "../mocks/mySchedule.js";

export {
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
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
  WEEKLY_PATTERN,
};

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lấy toàn bộ dữ liệu bảng lịch làm việc tuần */
export async function getScheduleBoard(weekKey) {
  await delay(200);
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
export async function saveScheduleDraft(schedules) {
  await delay(250);
  saveSchedules(schedules);
  return { ok: true, schedules };
}

/** Công bố lịch làm việc chính thức (Official) */
export async function publishSchedule(schedules) {
  await delay(400);
  confirmSchedule(schedules);
  return { ok: true, status: "OFFICIAL", schedules };
}

/** Lắng nghe thay đổi dữ liệu lịch làm việc để tự động cập nhật UI */
export const subscribeSchedule = (listener) => dbSubscribe(listener);

// ---------- API cho nhân viên / hệ thống chung ----------
export const generateSchedule = (data) => httpClient.post("/schedule/generate", data).then((r) => r.data);
export const getSchedule = (params) => httpClient.get("/schedule", { params }).then((r) => r.data);
export const updateShift = (id, data) => httpClient.put(`/schedule/shifts/${id}`, data).then((r) => r.data);
export const applySchedule = (data) => httpClient.post("/schedule/apply", data).then((r) => r.data);
export const getMySchedule = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockMySchedule(params))
    : httpClient.get("/me/schedule", { params }).then((r) => r.data);
