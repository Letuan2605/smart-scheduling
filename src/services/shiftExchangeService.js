import httpClient from "./httpClient.js";
import * as mockStore from "../mocks/shiftExchangeMock.js";
import { subscribe as dbSubscribe } from "../mocks/db.js";
import {
  createMockExchangeRequest,
  getMockExchangeCandidates,
  getMockExchangeRequests,
  updateMockExchangeRequest,
} from "../mocks/shiftExchange.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR06 / US15, US16, US17 - Đổi ca làm việc

function isEmployeeRole() {
  try {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    return user?.role === "employee";
  } catch {
    return false;
  }
}

export const getExchangeRequests = (params) => {
  if (USE_MOCK) {
    if (isEmployeeRole()) {
      return getMockExchangeRequests(params);
    }
    return mockStore.getExchangeRequests();
  }
  return httpClient.get("/shift-exchange", { params }).then((r) => r.data);
};

export const getExchangeCandidates = (shift) => {
  if (USE_MOCK) {
    return Promise.resolve(getMockExchangeCandidates(shift));
  }
  return httpClient.get("/shift-exchange/candidates", { params: { shift_id: shift.id } }).then((response) => response.data);
};

export const createExchangeRequest = (data) => {
  if (USE_MOCK) {
    if (isEmployeeRole()) {
      return Promise.resolve(createMockExchangeRequest(data));
    }
    return mockStore.createExchangeRequest(data);
  }
  return httpClient.post("/shift-exchange", data).then((r) => r.data);
};

export const sendExchangeRequest = createExchangeRequest;

export const peerRespondExchange = (id, data) => {
  if (USE_MOCK) {
    return mockStore.peerRespondExchange(id, data);
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "peer_respond", ...data }).then((r) => r.data);
};

export const managerApproveExchange = (id, managerNote) => {
  if (USE_MOCK) {
    return mockStore.managerApproveExchange(id, managerNote);
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "approve", managerNote }).then((r) => r.data);
};

export const managerRejectExchange = (id, rejectReason) => {
  if (USE_MOCK) {
    return mockStore.managerRejectExchange(id, rejectReason);
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "reject", rejectReason }).then((r) => r.data);
};

export const cancelExchangeRequest = (id) => {
  if (USE_MOCK) {
    if (isEmployeeRole()) {
      return Promise.resolve(updateMockExchangeRequest(id, { action: "cancel" }));
    }
    return mockStore.cancelExchangeRequest(id);
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "cancel" }).then((r) => r.data);
};

export const respondExchange = async (id, data) => {
  if (USE_MOCK) {
    if (isEmployeeRole()) {
      return Promise.resolve(updateMockExchangeRequest(id, data));
    }
    if (data.action === "peer_respond") {
      return mockStore.peerRespondExchange(id, data);
    }
    if (data.action === "approve") {
      return mockStore.managerApproveExchange(id, data.managerNote);
    }
    if (data.action === "reject") {
      return mockStore.managerRejectExchange(id, data.rejectReason);
    }
    if (data.action === "cancel") {
      return mockStore.cancelExchangeRequest(id);
    }
  }
  return httpClient.patch(`/shift-exchange/${id}`, data).then((r) => r.data);
};

export const subscribeShiftExchange = (listener) => dbSubscribe(listener);

export {
  mockStore,
};
