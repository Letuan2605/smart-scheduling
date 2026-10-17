import httpClient from "./httpClient";
import {
  getEmployees as dbGetEmployees,
  addEmployee as dbAddEmployee,
  updateEmployee as dbUpdateEmployee,
  subscribe as dbSubscribe,
} from "../mocks/db";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

// FR03 - hồ sơ nhân viên, Role_Tag, khóa tài khoản
// Toàn bộ đọc/ghi mock đều đi qua src/mocks/db.js (Single Source of Truth)

export const subscribeEmployees = (listener) => dbSubscribe(listener);

export async function getEmployees(params) {
  if (USE_MOCK) return dbGetEmployees(params);
  const r = await httpClient.get("/employees", { params });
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

export async function getMyProfile(params) {
  if (USE_MOCK) {
    const list = dbGetEmployees();
    return list[0] ?? null;
  }
  const r = await httpClient.get("/me", { params });
  return r.data;
}

export async function updateMyProfile(data) {
  if (USE_MOCK) {
    const list = dbGetEmployees();
    if (list[0]) return dbUpdateEmployee(list[0].id, data);
    return data;
  }
  const r = await httpClient.put("/me", data);
  return r.data;
}
