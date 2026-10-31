// =============================================================================
// File: src/services/shiftExchangeService.js
// Tầng: Dịch vụ Đổi ca làm việc (US15, US16, US17)
// =============================================================================

import {
  getExchangeRequests as mockGetExchangeRequests,
  getExchangeCandidates as mockGetExchangeCandidates,
  createExchangeRequest as mockCreateExchangeRequest,
  peerRespondExchange as mockPeerRespondExchange,
  managerApproveExchange as mockManagerApproveExchange,
  managerRejectExchange as mockManagerRejectExchange,
  cancelExchangeRequest as mockCancelExchangeRequest,
} from "../mocks/shiftExchangeMock.js";
import { getCurrentUser } from "./authService.js";

export const getExchangeRequests = (params) => {
  const all = mockGetExchangeRequests(params);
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
};

export const getExchangeCandidates = async (shift) => {
  return mockGetExchangeCandidates(shift);
};

export const createExchangeRequest = async (data) => {
  // BACKEND: Tạo yêu cầu đổi ca vào bảng shift_exchanges, gửi thông báo cho đồng nghiệp được chọn
  return mockCreateExchangeRequest(data);
};

export const sendExchangeRequest = createExchangeRequest;

export const peerRespondExchange = async (id, data) => {
  // BACKEND: Đồng nghiệp phản hồi chấp thuận hoặc từ chối đổi ca, cập nhật status (waiting_manager / peer_rejected)
  return mockPeerRespondExchange(id, data);
};

export const managerApproveExchange = async (id, managerNote) => {
  // BACKEND: Manager phê duyệt hoán đổi ca: kiểm tra xung đột lịch, luật nghỉ 12h, hoán đổi 2 nhân viên trong bảng schedules và cập nhật attendance
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền phê duyệt đơn đổi ca.");
  }
  return mockManagerApproveExchange(id, managerNote);
};

export const managerRejectExchange = async (id, rejectReason) => {
  // BACKEND: Manager từ chối đổi ca, lưu lý do và thông báo cho 2 nhân viên
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền từ chối đơn đổi ca.");
  }
  return mockManagerRejectExchange(id, rejectReason);
};

export const cancelExchangeRequest = async (id) => {
  // BACKEND: Nhân viên hủy yêu cầu đổi ca đang chờ xử lý
  return mockCancelExchangeRequest(id);
};

export const respondExchange = async (id, data) => {
  if (data.action === "peer_respond" || data.action === "accept" || data.action === "decline") {
    return peerRespondExchange(id, data);
  }
  if (data.action === "approve") {
    return managerApproveExchange(id, data.managerNote);
  }
  if (data.action === "reject") {
    return managerRejectExchange(id, data.rejectReason);
  }
  if (data.action === "cancel") {
    return cancelExchangeRequest(id);
  }
  return { id, ...data };
};

export const subscribeShiftExchange = () => {
  return () => {};
};

export const mockStore = {
  getExchangeRequests,
  getExchangeCandidates,
  createExchangeRequest,
  peerRespondExchange,
  managerApproveExchange,
  managerRejectExchange,
  cancelExchangeRequest,
};

export default {
  getExchangeRequests,
  getExchangeCandidates,
  createExchangeRequest,
  sendExchangeRequest,
  peerRespondExchange,
  managerApproveExchange,
  managerRejectExchange,
  cancelExchangeRequest,
  respondExchange,
  subscribeShiftExchange,
  mockStore,
};
