// =============================================================================
// File: src/services/leaveService.js
// Tầng: Dịch Vụ Nghỉ Phép (US20, US21, US22, US23) - kết nối backend Laravel
// Mọi thao tác (gửi / duyệt / từ chối / hủy / thay ca / mở ca trực) đi qua API;
// backend tạo thông báo và gửi email cho người liên quan.
// =============================================================================

import httpClient from "./httpClient.js";
import { getCurrentUser } from "./authService.js";

const businessError = (message) => Object.assign(new Error(message), { business: true });

// Lỗi nghiệp vụ từ server (HTTP 4xx kèm message) -> hiển thị đúng nội dung cho người dùng
async function call(fn) {
  try {
    const res = await fn();
    return res.data;
  } catch (err) {
    const status = err.response?.status;
    const message = err.response?.data?.message;
    if (message && status && status < 500) throw businessError(message);
    throw err;
  }
}

const rawId = (id) => String(id).replace(/\D/g, "");
const item = (data) => data?.data;

export async function getLeaveRequests(params) {
  const data = await call(() =>
    httpClient.get("/leave-requests", { params: params?.status && params.status !== "all" ? { status: params.status } : undefined })
  );
  let list = data?.data || [];
  if (params?.employeeId && params.employeeId !== "all") {
    list = list.filter((r) => r.employeeId === params.employeeId);
  }
  return list;
}

export async function submitLeave(payload) {
  const body = {
    reason: payload.reason,
    leaveType: payload.leaveType,
    isoDate: payload.isoDate || payload.date,
  };
  if (payload.shift_id || payload.shiftId) body.shift_id = payload.shift_id || payload.shiftId;
  const u = getCurrentUser();
  if (u?.role === "manager" && payload.employeeId) body.employeeId = payload.employeeId;
  return item(await call(() => httpClient.post("/leave-requests", body)));
}

export const createLeaveRequest = submitLeave;

export async function getReplacementSuggestions(id) {
  const data = await call(() => httpClient.get(`/leave-requests/${rawId(id)}/candidates`));
  return data?.data || [];
}

// Giữ tên cũ cho giao diện: gợi ý người thay do server tính theo vai trò và lịch rảnh
export async function getAIReplacementCandidates(req) {
  if (!req?.id) return [];
  return getReplacementSuggestions(req.id);
}

export async function approveLeave(id, managerNote = "") {
  return item(await call(() => httpClient.post(`/leave-requests/${rawId(id)}/approve`, { note: managerNote })));
}

export async function rejectLeave(id, managerNote = "") {
  if (!managerNote.trim()) throw businessError("Vui lòng nhập lý do từ chối.");
  return item(await call(() => httpClient.post(`/leave-requests/${rawId(id)}/reject`, { reason: managerNote.trim() })));
}

export async function requestReplacement(id, candidate) {
  if (!candidate?.id && !candidate?.replacementId) throw businessError("Chưa chọn nhân viên thay thế.");
  return item(
    await call(() =>
      httpClient.post(`/leave-requests/${rawId(id)}/replacement`, { replacementId: candidate.replacementId || candidate.id })
    )
  );
}

export async function respondReplacement(id, accept, note = "") {
  return item(await call(() => httpClient.post(`/leave-requests/${rawId(id)}/replacement/respond`, { accept: Boolean(accept), note })));
}

export async function cancelReplacementRequest(id) {
  return item(await call(() => httpClient.post(`/leave-requests/${rawId(id)}/replacement/cancel`)));
}

export async function createOpenShiftFromLeave(id) {
  return item(await call(() => httpClient.post(`/leave-requests/${rawId(id)}/open-shift`)));
}

export async function cancelLeaveRequest(id) {
  // Server kiểm tra: đã có người thay / đã có người nhận ca mở thì chặn; còn mở thì hủy ca mở
  const data = await call(() => httpClient.post(`/leave-requests/${rawId(id)}/cancel`));
  return { success: true, req: data?.data };
}

export const resetMockLeaveData = () => ({ success: true });

// Tương thích ngược: dữ liệu nay nằm ở server, không còn bản lưu cục bộ
export const initialLeaveRequests = [];
export const getSavedLeaveRequests = () => [];

export const subscribeLeave = () => () => {};

export default {
  getLeaveRequests,
  submitLeave,
  createLeaveRequest,
  getReplacementSuggestions,
  getAIReplacementCandidates,
  approveLeave,
  rejectLeave,
  requestReplacement,
  respondReplacement,
  cancelReplacementRequest,
  cancelLeaveRequest,
  createOpenShiftFromLeave,
  resetMockLeaveData,
  initialLeaveRequests,
  getSavedLeaveRequests,
  subscribeLeave,
};
