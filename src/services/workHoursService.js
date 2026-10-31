import httpClient from "./httpClient";
import { workHoursMock, db } from "./adapters/index.js";

export const getEmployeeById = (id) => (db?.getEmployeeById ? db.getEmployeeById(id) : null);

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// US14 - Tổng hợp giờ làm (Manager)
// Toàn bộ đọc/ghi mock đều đi qua mockAdapter / db.js

export const subscribeWorkHours = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

// Danh sách nhân viên + Role_Tag để đổ vào 2 bộ lọc
export async function getEmployeeOptions() {
  if (USE_MOCK) return { employees: workHoursMock?.mockEmployees || [], roleTags: workHoursMock?.mockRoleTags || [] };
  const res = await httpClient.get("/employees", { params: { fields: "id,name,roleTag" } });
  return res.data;
}

// Bảng tổng hợp theo kỳ + bộ lọc. params: { period: "week"|"month"|"range", from, to, employeeId, roleTag }
export async function getWorkHoursSummary(params) {
  if (USE_MOCK) return workHoursMock?.buildSummary ? workHoursMock.buildSummary(params) : null;
  const res = await httpClient.get("/work-hours", { params });
  return res.data;
}

// Chi tiết từng ca của một nhân viên trong kỳ đang xem
export async function getEmployeeShiftDetail(employeeId, params) {
  if (USE_MOCK) return workHoursMock?.buildDetail ? workHoursMock.buildDetail(employeeId, params) : null;
  const res = await httpClient.get(`/work-hours/${employeeId}/shifts`, { params });
  return res.data;
}
