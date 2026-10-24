// Dữ liệu giả cho US22 (Đối soát chấm công) và US23 (Điều chỉnh chấm công).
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