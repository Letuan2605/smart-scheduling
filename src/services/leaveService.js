import httpClient from "./httpClient";
import {
  createMockLeaveRequest,
  getMockLeaveRequests,
  updateMockLeaveRequest,
} from "../mocks/emergencyLeave";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const getLeaveRequests = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockLeaveRequests(params))
    : httpClient.get("/leave", { params }).then((response) => response.data);

export const submitLeave = (data) =>
  USE_MOCK
    ? Promise.resolve(createMockLeaveRequest(data))
    : httpClient.post("/leave", data).then((response) => response.data);

export const cancelLeaveRequest = (id) =>
  USE_MOCK
    ? Promise.resolve(updateMockLeaveRequest(id, { action: "cancel" }))
    : httpClient.patch(`/leave/${id}`, { action: "cancel" }).then((response) => response.data);

export const updateLeaveStatus = (id, status) =>
  USE_MOCK
    ? Promise.resolve(updateMockLeaveRequest(id, { status }))
    : httpClient.patch(`/leave/${id}`, { status }).then((response) => response.data);

export const getReplacementSuggestions = (id) => httpClient.get(`/leave/${id}/suggestions`).then((response) => response.data);
export const confirmReplacement = (id, data) => httpClient.post(`/leave/${id}/replacement`, data).then((response) => response.data);
