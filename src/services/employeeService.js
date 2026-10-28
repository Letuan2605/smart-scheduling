import httpClient from "./httpClient.js";
import {
  getEmployees as dbGetEmployees,
  getEmployeeCounts as dbGetEmployeeCounts,
  addEmployee as dbAddEmployee,
  updateEmployee as dbUpdateEmployee,
  subscribe as dbSubscribe,
} from "../mocks/db.js";
import { getMockMyProfile, updateMockMyProfile } from "../mocks/profile.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR03 - hồ sơ nhân viên, Role_Tag, khóa tài khoản
// Toàn bộ đọc/ghi mock đều đi qua src/mocks/db.js (Single Source of Truth)

export const subscribeEmployees = (listener) => dbSubscribe(listener);

/**
 * Lấy danh sách nhân viên có bộ lọc
 */
export async function getEmployees(params) {
  if (USE_MOCK) return dbGetEmployees(params);
  const r = await httpClient.get("/employees", { params });
  return r.data;
}

/**
 * Thống kê số lượng nhân viên dùng chung toàn hệ thống (Việc 1):
 * { total, active, onLeave, resigned }
 * Trong đó: total = active + onLeave (Tất cả trừ "Nghỉ việc")
 */
export async function getEmployeeCounts() {
  if (USE_MOCK) return dbGetEmployeeCounts();
  const r = await httpClient.get("/employees/counts");
  return r.data;
}

export async function createEmployee(data) {
  if (USE_MOCK) return dbAddEmployee(data);
  const r = await httpClient.post("/employees", data);
  return r.data;
}

export async function updateEmployee(id, data) {
  if (USE_MOCK) return dbUpdateEmployee(id, data);
  const r = await httpClient.put(`/employees/${id}`, data);
  return r.data;
}

export async function lockEmployee(id, data) {
  if (USE_MOCK) {
    const list = dbGetEmployees();
    const emp = list.find((e) => e.id === id);
    const locked = data?.locked ?? (emp?.account?.status !== "locked");
    return dbUpdateEmployee(id, {
      account: emp?.account ? { ...emp.account, status: locked ? "locked" : "active" } : null,
    });
  }
  const r = await httpClient.patch(`/employees/${id}/lock`, data);
  return r.data;
}

export async function getMyProfile(userOrParams) {
  if (USE_MOCK) {
    if (userOrParams && (userOrParams.email || userOrParams.id || userOrParams.name)) {
      return getMockMyProfile(userOrParams);
    }
    const list = dbGetEmployees();
    return list[0] ?? null;
  }
  const r = await httpClient.get("/me");
  return r.data;
}

export async function updateMyProfile(data, user) {
  if (USE_MOCK) {
    if (user) {
      return updateMockMyProfile(user, data);
    }
    const list = dbGetEmployees();
    if (list[0]) return dbUpdateEmployee(list[0].id, data);
    return data;
  }
  const formData = new FormData();
  formData.append("phone", data.phone);
  formData.append("address", data.address);
  if (data.avatar) formData.append("avatar", data.avatar);
  formData.append("_method", "PUT");
  return httpClient.post("/me", formData).then((r) => r.data);
}
