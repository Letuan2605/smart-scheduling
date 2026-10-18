import httpClient from "./httpClient";
import { acceptMockOpenShift, getMockOpenShifts } from "../mocks/openShifts";

// FR07 - Open Shift / Shift Bidding
// TODO: kiểm tra lại đường dẫn API với Backend (Laravel)
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const getOpenShifts = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockOpenShifts(params))
    : httpClient.get("/open-shifts", { params }).then((r) => r.data);

export const createOpenShift = (data) => httpClient.post("/open-shifts", data).then((r) => r.data);

export const acceptOpenShift = (id, data) =>
  USE_MOCK
    ? Promise.resolve(acceptMockOpenShift(id, data))
    : httpClient.post(`/open-shifts/${id}/accept`, data).then((r) => r.data);
