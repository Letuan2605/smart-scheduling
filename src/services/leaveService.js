// =============================================================================
// File: src/services/leaveService.js
// Tầng: Dịch Vụ Nghỉ Phép (US20, US21, US22, US23)
// =============================================================================

import httpClient from "./httpClient.js";
import {
  getSavedLeaveRequests,
  saveLeaveRequests,
  getAIReplacementCandidates,
  initialLeaveRequests,
} from "../mocks/leaveMock.js";
import { getCurrentUser } from "./authService.js";
import { getSavedOpenShifts, saveOpenShifts } from "./openShiftService.js";
import { createNotification } from "./notificationService.js";
import { restoreEmployeeShiftInSchedule } from "./scheduleService.js";

const ALLOWED = {
  approve: ["pending"],
  reject: ["pending"],
  requestReplacement: ["approved"],
  respond: ["replacement_pending"],
  cancelRequest: ["replacement_pending"],
  openShift: ["approved"],
};

const NO_REPLACEMENT = {
  replacementId: null,
  replacementName: null,
  replacementRole: null,
  replacementRequestedAt: null,
  replacementAssignedAt: null,
};

const now = () =>
  `${new Date().toLocaleDateString("vi-VN")} ${new Date().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

const businessError = (message) => Object.assign(new Error(message), { business: true });

const listeners = new Set();

export const subscribeLeave = (listener) => {
  if (typeof listener === "function") {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }
  return () => {};
};

export const notifyLeaveChange = () => {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error("Leave listener error:", e);
    }
  });
};

function transition(id, action, patch) {
  const list = getSavedLeaveRequests();
  const req = list.find((r) => r.id === id);
  if (!req) throw businessError("Không tìm thấy đơn xin nghỉ.");
  if (!ALLOWED[action].includes(req.status)) {
    throw businessError(
      req.status === "rejected"
        ? "Đơn này đã bị từ chối nên không thể xử lý tiếp."
        : "Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách."
    );
  }
  const next = { ...req, ...patch(req) };
  saveLeaveRequests(list.map((r) => (r.id === id ? next : r)));
  return next;
}

export async function getLeaveRequests(params) {
  const u = getCurrentUser();
  const isManager = u?.role === "manager" || params?.scope === "manager";

  if (isManager) {
    try {
      const res = await httpClient.get("/manager/leave-requests", { params });
      const list = res.data?.data ?? res.data?.items ?? res.data;
      if (Array.isArray(list)) return list;
    } catch {
      // fallback
    }
  }

  try {
    const res = await httpClient.get("/staff/leave-requests", { params });
    const list = res.data?.data ?? res.data?.items ?? res.data;
    if (Array.isArray(list)) {
      return list;
    }
  } catch (err) {
    try {
      const res = await httpClient.get("/leave-requests", { params });
      const list = res.data?.data ?? res.data?.items ?? res.data;
      if (Array.isArray(list)) return list;
    } catch {
      // ignore
    }
  }
  return [];
}

export async function submitLeave(data) {
  const payload = {
    shift_id: data.shift_id ?? data.shiftId ?? data.shift?.id,
    shiftId: data.shift_id ?? data.shiftId ?? data.shift?.id,
    date: data.date ?? data.isoDate ?? data.shiftDate,
    reason: data.reason ?? data.ly_do,
    note: data.note ?? data.ghi_chu ?? "",
    leaveType: data.leaveType ?? data.leave_type ?? "unpaid",
  };

  const res = await httpClient.post("/staff/leave-requests", payload);
  notifyLeaveChange();
  return res.data?.data ?? res.data;
}

export const createLeaveRequest = submitLeave;

export async function getReplacementSuggestions(id) {
  const cleanId = String(id).replace(/[^0-9]/g, "");
  try {
    const res = await httpClient.get(`/manager/leave-requests/${cleanId}/replacement-suggestions`);
    const list = res.data?.data ?? res.data?.items ?? res.data;
    if (Array.isArray(list)) {
      return list;
    }
  } catch (e) {
    // fallback
  }

  const item = getSavedLeaveRequests().find((r) => r.id === id);
  if (!item) return [];
  return getAIReplacementCandidates(item);
}

export async function approveLeave(id, managerNote = "") {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền phê duyệt đơn nghỉ phép.");
  }

  const cleanId = String(id).replace(/[^0-9]/g, "");
  try {
    const res = await httpClient.post(`/manager/leave-requests/${cleanId}/approve`, {
      note: managerNote || "Quản lý đã phê duyệt đơn xin nghỉ.",
    });
    notifyLeaveChange();
    return res.data?.data ?? res.data;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    throw businessError(msg);
  }
}

export async function rejectLeave(id, managerNote = "") {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền từ chối đơn nghỉ phép.");
  }
  if (!managerNote.trim()) throw businessError("Vui lòng nhập lý do từ chối.");

  const cleanId = String(id).replace(/[^0-9]/g, "");
  try {
    const res = await httpClient.post(`/manager/leave-requests/${cleanId}/reject`, {
      reason: managerNote.trim(),
    });
    notifyLeaveChange();
    return res.data?.data ?? res.data;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    throw businessError(msg);
  }
}

export async function requestReplacement(id, candidate) {
  if (!candidate?.id && !candidate?.replacementId) throw businessError("Chưa chọn nhân viên thay thế.");
  const candId = candidate.id || candidate.replacementId;
  const cleanId = String(id).replace(/[^0-9]/g, "");

  try {
    const res = await httpClient.post(`/manager/leave-requests/${cleanId}/assign-replacement`, {
      replacementId: candId,
    });
    notifyLeaveChange();
    return res.data?.data ?? res.data;
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    throw businessError(msg);
  }
}

export async function respondReplacement(id, accept, note = "") {
  // Giả lập tương tác nếu dùng UI mockup
  if (accept) {
    return transition(id, "respond", () => ({
      status: "replacement_confirmed",
      replacementAssignedAt: now(),
      managerNote: note ? `Người thay nhận ca: ${note}` : "Người thay đã nhận ca.",
    }));
  }
  return transition(id, "respond", (cur) => ({
    status: "approved",
    declinedIds: [...new Set([...(cur.declinedIds || []), cur.replacementId])],
    ...NO_REPLACEMENT,
    managerNote: note ? `Người thay từ chối: ${note}` : "Người thay đã từ chối.",
  }));
}

export async function cancelReplacementRequest(id) {
  return transition(id, "cancelRequest", () => ({
    status: "approved",
    ...NO_REPLACEMENT,
  }));
}

export async function createOpenShiftFromLeave(id) {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền tạo ca trực mở từ đơn nghỉ.");
  }
  return transition(id, "openShift", () => ({
    openShiftCreated: true,
  }));
}

export async function cancelLeaveRequest(id) {
  const cleanId = String(id).replace(/[^0-9]/g, "");
  const res = await httpClient.post(`/staff/leave-requests/${cleanId}/cancel`);
  notifyLeaveChange();
  return res.data?.data ?? res.data ?? { success: true };
}

export async function getLeaveRequestDetail(id) {
  const cleanId = String(id).replace(/[^0-9]/g, "");
  try {
    const res = await httpClient.get(`/manager/leave-requests/${cleanId}`);
    return res.data?.data ?? res.data;
  } catch {
    const res = await httpClient.get(`/staff/leave-requests/${cleanId}`);
    return res.data?.data ?? res.data;
  }
}

export const resetMockLeaveData = () => ({ success: true });
export { getAIReplacementCandidates, initialLeaveRequests, getSavedLeaveRequests };

export default {
  getLeaveRequests,
  submitLeave,
  createLeaveRequest,
  getReplacementSuggestions,
  approveLeave,
  rejectLeave,
  requestReplacement,
  respondReplacement,
  cancelReplacementRequest,
  cancelLeaveRequest,
  getLeaveRequestDetail,
  resetMockLeaveData,
  getAIReplacementCandidates,
  initialLeaveRequests,
  getSavedLeaveRequests,
  createOpenShiftFromLeave,
  subscribeLeave,
};
