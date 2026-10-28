import httpClient from "./httpClient.js";
import * as mockStore from "../mocks/shiftExchangeMock.js";
import { subscribe as dbSubscribe } from "../mocks/db.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR06 / US15, US16, US17 - Đổi ca làm việc

export const getExchangeRequests = (params) => {
  if (USE_MOCK) {
    return mockStore.getExchangeRequests();
  }
  return httpClient.get("/shift-exchange", { params }).then((r) => r.data);
};

export const createExchangeRequest = (data) => {
  if (USE_MOCK) {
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
    return mockStore.cancelExchangeRequest(id);
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "cancel" }).then((r) => r.data);
};

export const respondExchange = async (id, data) => {
  if (USE_MOCK) {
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
