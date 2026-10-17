import httpClient from "./httpClient";
import { buildDashboard } from "../mocks/dashboardStats";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

// US24 - Dashboard quản lý (Manager)
// TODO: kiểm tra lại đường dẫn API và tên tham số với Backend (Laravel)
// params: { period: "week"|"month"|"range", from, to, roleTag, shiftName }
export async function getDashboardStats(params) {
  if (USE_MOCK) return buildDashboard(params);
  const res = await httpClient.get("/dashboard", { params });
  return res.data;
}
