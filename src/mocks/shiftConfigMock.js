// MOCK-ONLY: xóa khi có backend.
// Giả lập backend /shift-config qua src/mocks/db.js
import { getShiftConfig, saveShiftConfig } from "./db.js";

export function getSavedShiftConfig() {
  return getShiftConfig();
}

export function saveShiftConfigData(data) {
  return saveShiftConfig(data);
}