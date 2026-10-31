// MOCK-ONLY: xóa khi có backend.
// Dữ liệu giả cho US25 (Đối soát chấm công) và US26 (Điều chỉnh chấm công).
// Đọc và ghi thẳng vào sổ cái chung (src/mocks/db.js).
import {
  STATUSES,
  buildAttendance as dbBuildAttendance,
  adjustAttendance,
  getShiftHistory,
} from "./db.js";

export { STATUSES };

export function buildAttendance(params) {
  return dbBuildAttendance(params);
}

export function adjustRecord(id, payload) {
  return adjustAttendance(id, payload);
}

export const recordHistory = (id) => getShiftHistory(id);