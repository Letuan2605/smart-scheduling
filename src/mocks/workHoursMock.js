// MOCK-ONLY: xóa khi có backend.
import {
  liveEmployeeRoster,
  pad,
  toISO,
  toVN,
  toMin,
  fmtMin,
  SHIFT_DEFS,
  SHIFT_NAMES,
  getLiveSettings,
  WEEKLY_PATTERN,
  startOfDay,
  mondayOf,
  addDays,
  getCalculatedShifts,
  getShiftById,
  getShiftHistory,
  adjustAttendance,
  resolvePeriod,
  buildWorkHoursSummary,
  buildWorkHoursDetail,
  listShifts,
} from "./db.js";

// US14 (Tổng hợp giờ làm) / US22 (Đối soát chấm công) / US25 (Dashboard) - Đồng bộ 100% dữ liệu qua db.js (SSOT)
export const mockEmployees = liveEmployeeRoster;
export const mockRoleTags = ["Shift_Leader", "Barista", "Cashier", "Waiter"];

export {
  pad,
  toISO,
  toVN,
  toMin,
  fmtMin,
  SHIFT_DEFS,
  SHIFT_NAMES,
  getLiveSettings,
  WEEKLY_PATTERN,
  startOfDay,
  mondayOf,
  addDays,
  getCalculatedShifts,
  getShiftById,
  getShiftHistory,
  resolvePeriod,
  listShifts,
};

export const GRACE_MIN = 5;

export const adjustShift = (id, payload) => adjustAttendance(id, payload);
export const buildSummary = (params) => buildWorkHoursSummary(params);
export const buildDetail = (employeeId, params) => buildWorkHoursDetail(employeeId, params);