import httpClient from "./httpClient";
import { dashboardMock, db } from "./adapters/index.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// US28 - Dashboard quản lý (Manager)
// Toàn bộ đọc/ghi mock đều đi qua mockAdapter / db.js

export const subscribeDashboard = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

export async function getDashboardStats(params) {
  if (USE_MOCK) return dashboardMock?.buildDashboard ? dashboardMock.buildDashboard(params) : null;
  const res = await httpClient.get("/dashboard", { params });
  return res.data;
}
