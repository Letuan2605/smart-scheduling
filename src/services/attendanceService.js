import httpClient from "./httpClient";
import {
  createMockCheckIn,
  createMockCheckOut,
  getMockAttendance,
  getMockAttendanceConfig,
} from "../mocks/attendance";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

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

export const adjustAttendance = (id, data) => httpClient.put(`/attendance/${id}`, data).then((response) => response.data);
