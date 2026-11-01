// =============================================================================
// File: src/services/attendanceService.js
// Tầng: Dịch vụ chấm công dùng chung cho Manager và Staff (US24, US25, US26)
// =============================================================================

import {
  buildAttendance,
  adjustRecord,
  recordHistory,
  createMockCheckIn,
  createMockCheckOut,
  getMockAttendance,
  getMockAttendanceConfig,
  submitExplanation as mockSubmitExplanation,
  listMyExplanations as mockListMyExplanations,
  cancelExplanation as mockCancelExplanation,
  listExplanationsForManager as mockListExplanationsForManager,
  approveExplanation as mockApproveExplanation,
  rejectExplanation as mockRejectExplanation,
  getAttendanceRecordHistory as mockGetAttendanceRecordHistory,
  adjustMockAttendance as mockAdjustMockAttendance,
  getMockAttendanceRows,
} from "../mocks/attendanceMock.js";
import { getCurrentUser } from "./authService.js";

export { getMockAttendanceRows };

export const subscribeAttendance = () => {
  return () => {};
};

/**
 * Lấy trạng thái chấm công của nhân viên trong ngày hôm nay (dùng cho Topbar chip & Thẻ Ca hôm nay)
 */
export function getTodayAttendanceStatus() {
  // Trả về dữ liệu mẫu giao diện chuẩn cho nhân viên
  return {
    hasShift: true,
    shiftName: "Sáng",
    startTime: "06:00",
    endTime: "12:00",
    isCheckedIn: false,
    label: "Sẵn sàng check-in ca Sáng (06:00)",
    tone: "warning",
    canCheckIn: true,
  };
}

/**
 * Thao tác check-in nhanh của nhân viên hôm nay
 */
export async function staffCheckInToday({ employeeId, shiftName }) {
  // BACKEND: Nhân viên check-in ca hôm nay (lưu tọa độ GPS, ảnh check-in và thời gian thực tế vào bảng attendance_logs)
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const timeStr = `${hh}:${mm}`;
  return { success: true, checkInTime: timeStr, employeeId, shiftName };
}

// ---------- Staff (US24 - Check-in/out) ----------
export const getAttendanceConfig = async () => {
  return getMockAttendanceConfig();
};

export const checkIn = async (data) => {
  // BACKEND: server kiểm tra giờ + GPS (chống giả mạo vị trí)
  const u = getCurrentUser();
  if (u && u.role === "staff" && u.employeeId && data?.employeeId && data.employeeId !== u.employeeId) {
    throw new Error("Không thể chấm công hộ nhân viên khác.");
  }
  const empId = data?.employeeId || u?.employeeId || u?.id || "NV001";
  return createMockCheckIn({ ...data, employeeId: empId });
};

export const checkOut = async (data) => {
  // BACKEND: server kiểm tra giờ + GPS (chống giả mạo vị trí)
  const u = getCurrentUser();
  if (u && u.role === "staff" && u.employeeId && data?.employeeId && data.employeeId !== u.employeeId) {
    throw new Error("Không thể chấm công hộ nhân viên khác.");
  }
  const empId = data?.employeeId || u?.employeeId || u?.id || "NV001";
  return createMockCheckOut({ ...data, employeeId: empId });
};

export const getAttendance = async (params) => {
  const u = getCurrentUser();
  const empId =
    (u?.role === "staff" ? (u.employeeId || u.id) : params?.employeeId) ||
    (typeof params === "string" ? params : params?.employeeId);
  return getMockAttendance({ employeeId: empId });
};

// ---------- Manager (US25 (Đối soát) & US26 (Điều chỉnh)) ----------

export async function getAttendanceRecords(params) {
  return buildAttendance(params);
}

export async function adjustAttendance(id, payload) {
  // BACKEND: Quản lý điều chỉnh bản ghi chấm công (lưu lịch sử điều chỉnh vào attendance_audit_logs)
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền điều chỉnh chấm công.");
  }
  return adjustRecord(id, payload);
}

export async function getAttendanceHistory(id) {
  return recordHistory(id);
}

// ---------- Giải trình chấm công (Staff & Manager) ----------

export async function submitExplanation(payload) {
  // BACKEND: Nhân viên gửi đơn giải trình chấm công (quên chấm công / đi muộn có lý do) vào bảng attendance_explanations
  return mockSubmitExplanation(payload);
}

export function listMyExplanations(options) {
  return mockListMyExplanations(options) || [];
}

export async function cancelExplanation(id) {
  // BACKEND: Nhân viên hủy đơn giải trình đang chờ duyệt
  return mockCancelExplanation(id);
}

export function listExplanationsForManager(options) {
  return mockListExplanationsForManager(options) || [];
}

export async function approveExplanation(explanationId, options) {
  // BACKEND: Quản lý duyệt giải trình: cập nhật trạng thái đơn thành approved, tự động cập nhật giờ chấm công thực tế tương ứng trong bảng attendance_logs
  return mockApproveExplanation(explanationId, options);
}

export async function rejectExplanation(explanationId, options) {
  // BACKEND: Quản lý từ chối giải trình, lưu lý do và thông báo cho nhân viên
  return mockRejectExplanation(explanationId, options);
}

export function getAttendanceRecordHistory(recordId) {
  return mockGetAttendanceRecordHistory(recordId);
}

export function adjustMockAttendance(recordId, patch) {
  // BACKEND: Lưu điều chỉnh trực tiếp trên sổ chấm công
  return mockAdjustMockAttendance(recordId, patch);
}

export default {
  subscribeAttendance,
  getTodayAttendanceStatus,
  staffCheckInToday,
  getAttendanceConfig,
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceRecords,
  adjustAttendance,
  getAttendanceHistory,
  submitExplanation,
  listMyExplanations,
  cancelExplanation,
  listExplanationsForManager,
  approveExplanation,
  rejectExplanation,
  getAttendanceRecordHistory,
  adjustMockAttendance,
};
