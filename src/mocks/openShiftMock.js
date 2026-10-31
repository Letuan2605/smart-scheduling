// MOCK-ONLY: xóa khi có backend.
// Dữ liệu giả cho Ca trực mở (Open Shifts)
// Đã chuyển sang lưu trữ tập trung qua db.js (SMART_SCHEDULING_DB_V1)
import { getOpenShifts, saveOpenShifts as dbSaveOpenShifts } from "./db.js";

export function getSavedOpenShifts() {
  return getOpenShifts();
}

export function saveOpenShifts(list) {
  return dbSaveOpenShifts(list);
}

export { getOpenShifts };
