import httpClient from "./httpClient";
import { getMockMySchedule } from "../mocks/mySchedule";

// FR05 - lập lịch, chỉnh tay, Apply
// TODO: kiểm tra lại đường dẫn API với Backend (Laravel)
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const generateSchedule = (data) => httpClient.post("/schedule/generate", data).then((r) => r.data);
export const getSchedule = (params) => httpClient.get("/schedule", { params }).then((r) => r.data);
export const updateShift = (id, data) => httpClient.put(`/schedule/shifts/${id}`, data).then((r) => r.data);
export const applySchedule = (data) => httpClient.post("/schedule/apply", data).then((r) => r.data);
export const getMySchedule = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockMySchedule(params))
    : httpClient.get("/me/schedule", { params }).then((r) => r.data);
