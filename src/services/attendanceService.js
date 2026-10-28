import httpClient from "./httpClient.js";
import { buildAttendance, adjustRecord, recordHistory } from "../mocks/attendanceMock.js";
import { subscribe as dbSubscribe } from "../mocks/db.js";
import {
  createMockCheckIn,
  createMockCheckOut,
  getMockAttendance,
  getMockAttendanceConfig,
} from "../mocks/attendance.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR11 - check-in/out và chỉnh chấm công
// Toàn bộ đọc/ghi mock đều đi qua src/mocks/db.js (Single Source of Truth)

export const subscribeAttendance = (listener) => dbSubscribe(listener);

// ---------- Staff (US24 - Check-in/out) ----------
export const getAttendanceConfig = () =>
  USE_MOCK
    ? Promise.resolve(getMockAttendanceConfig())
    : httpClient.get("/attendance/config").then((response) => response.data);

export const checkIn = (data) =>
  USE_MOCK
    ? Promise.resolve(createMockCheckIn(data))
    : httpClient.post("/attendance/check-in", data).then((response) => response.data);

export const checkOut = (data) =>
  USE_MOCK
    ? Promise.resolve(createMockCheckOut(data))
    : httpClient.post("/attendance/check-out", data).then((response) => response.data);

export const getAttendance = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockAttendance(params))
    : httpClient.get("/attendance", { params }).then((response) => response.data);

// ---------- Manager (US25 (Đối soát) & US26 (Điều chỉnh)) ----------

// Đối soát chấm công: danh sách bản ghi + thẻ tổng hợp theo trạng thái.
// params: { period: "week"|"month"|"range", from, to, employeeId, status }
export async function getAttendanceRecords(params) {
  if (USE_MOCK) return buildAttendance(params);
  const res = await httpClient.get("/attendance/reconciliation", { params });
  return res.data;
}

// Điều chỉnh một bản ghi. payload: { checkIn: "HH:MM", checkOut: "HH:MM", reason, modifier }
// Lỗi nghiệp vụ (thiếu lý do...) được ném ra dưới dạng Error có message tiếng Việt.
export async function adjustAttendance(id, payload) {
  if (USE_MOCK) return adjustRecord(id, payload);
  try {
    const res = await httpClient.put(`/attendance/${id}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(err?.response?.data?.message ?? "Không lưu được điều chỉnh. Vui lòng thử lại.", { cause: err });
  }
}

// Lịch sử các lần điều chỉnh của một bản ghi
export async function getAttendanceHistory(id) {
  if (USE_MOCK) return recordHistory(id);
  const res = await httpClient.get(`/attendance/${id}/history`);
  return res.data;
}
