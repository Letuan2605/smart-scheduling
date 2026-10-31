import httpClient from "./httpClient";
import { reportMock } from "./adapters/index.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// US29 - Báo cáo (xuất Excel). File Excel được tạo ở trình duyệt từ chính dữ liệu này
// (xem utils/exportExcel.js), nên Backend chỉ cần trả dữ liệu báo cáo.

// type: "roster" | "hours" | "attendance" | "payroll" | "dashboard"
// params: { period: "week"|"month"|"range", from, to, employeeId, roleTag }
// Trả về: { title, sheetName, fileBase, periodLabel, columns, rows, footer?, extraSheets? }
export async function getReportData(type, params) {
  if (USE_MOCK) return reportMock?.buildReport ? reportMock.buildReport(type, params) : null;
  const res = await httpClient.get(`/reports/${type}`, { params });
  return res.data;
}

// Báo cáo tổng hợp theo kỳ cho màn "Báo cáo": thẻ chỉ số, dữ liệu biểu đồ, bảng lương, bảng giờ làm
// và các sheet sẽ xuất ra Excel. params: { period, from, to, roleTag }
export async function getReportOverview(params) {
  if (USE_MOCK) return reportMock?.buildOverview ? reportMock.buildOverview(params) : null;
  const res = await httpClient.get("/reports/overview", { params });
  return res.data;
}
