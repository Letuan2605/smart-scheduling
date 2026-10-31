// MOCK-ONLY: xóa khi có backend.
// Dữ liệu cho US28 - Dashboard quản lý.
// Mọi số liệu đều tính ĐỘNG từ sổ cái chung src/mocks/db.js.
import { buildDashboard as dbBuildDashboard } from "./db.js";

export function buildDashboard(params) {
  return dbBuildDashboard(params);
}