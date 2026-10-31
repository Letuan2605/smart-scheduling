/**
 * File: src/services/shiftExchangeService.js
 * Tầng: Dịch vụ (Service Layer)
 * Nghiệp vụ: Đổi ca làm việc giữa nhân viên (US15, US16, US17)
 * Luồng 2 bước duyệt:
 *   1. Staff gửi yêu cầu -> Đồng nghiệp phản hồi (Chờ đồng nghiệp -> Chờ Manager duyệt / Bị từ chối)
 *   2. Manager đối soát và phê duyệt -> Hoán đổi ca trên lịch và sổ chấm công
 */

import httpClient from "./httpClient.js";
import { shiftExchangeMock, db } from "./adapters/index.js";
import { getCurrentUser } from "./authService.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";
const mockStore = shiftExchangeMock || {};

export const getExchangeRequests = (params) => {
  if (USE_MOCK) {
    const all = mockStore.getExchangeRequests ? mockStore.getExchangeRequests() : [];
    if (!params) return all;
    const u = getCurrentUser();
    const uid = u?.employeeId || u?.id;
    if (params.direction === "sent") {
      return all.filter((r) => r.requesterId === uid || r.sender_id === uid);
    }
    if (params.direction === "received") {
      return all.filter((r) => r.targetEmployeeId === uid || r.recipient_id === uid);
    }
    return all;
  }
  return httpClient.get("/shift-exchange", { params }).then((r) => r.data);
};

export const getExchangeCandidates = (shift) => {
  if (USE_MOCK) {
    return Promise.resolve(mockStore.getExchangeCandidates(shift));
  }
  return httpClient
    .get("/shift-exchange/candidates", { params: { shift_id: shift?.id } })
    .then((response) => response.data);
};

export const createExchangeRequest = (data) => {
  if (USE_MOCK) {
    return Promise.resolve(mockStore.createExchangeRequest(data));
  }
  return httpClient.post("/shift-exchange", data).then((r) => r.data);
};

export const sendExchangeRequest = createExchangeRequest;

export const peerRespondExchange = (id, data) => {
  if (USE_MOCK) {
    return Promise.resolve(mockStore.peerRespondExchange(id, data));
  }
  return httpClient
    .patch(`/shift-exchange/${id}`, { action: "peer_respond", ...data })
    .then((r) => r.data);
};

export const managerApproveExchange = (id, managerNote) => {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền phê duyệt đơn đổi ca.");
  }
  if (USE_MOCK) {
    return Promise.resolve(mockStore.managerApproveExchange(id, managerNote));
  }
  return httpClient
    .patch(`/shift-exchange/${id}`, { action: "approve", managerNote })
    .then((r) => r.data);
};

export const managerRejectExchange = (id, rejectReason) => {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền từ chối đơn đổi ca.");
  }
  if (USE_MOCK) {
    return Promise.resolve(mockStore.managerRejectExchange(id, rejectReason));
  }
  return httpClient
    .patch(`/shift-exchange/${id}`, { action: "reject", rejectReason })
    .then((r) => r.data);
};

export const cancelExchangeRequest = (id) => {
  if (USE_MOCK) {
    return Promise.resolve(mockStore.cancelExchangeRequest(id));
  }
  return httpClient.patch(`/shift-exchange/${id}`, { action: "cancel" }).then((r) => r.data);
};

export const respondExchange = async (id, data) => {
  if (USE_MOCK) {
    if (data.action === "peer_respond" || data.action === "accept" || data.action === "decline") {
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

export const subscribeShiftExchange = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

export { mockStore };
