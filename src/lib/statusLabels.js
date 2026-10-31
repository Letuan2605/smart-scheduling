/**
 * File: src/lib/statusLabels.js
 * Định nghĩa nhãn trạng thái và cấu hình màu sắc dùng chung
 */

export const SCHEDULE_STATUS = {
  draft: { label: "Bản nháp", tone: "neutral" },
  official: { label: "Đã công bố", tone: "success" },
};

export const EXCHANGE_STATUS = {
  pending_peer: { label: "Chờ đồng nghiệp", tone: "warning", hex: "#D97706" },
  pending_employee: { label: "Chờ đồng nghiệp", tone: "warning", hex: "#D97706" },
  pending_manager: { label: "Chờ Manager duyệt", tone: "info", hex: "#2563EB" },
  pending_approval: { label: "Chờ Manager duyệt", tone: "info", hex: "#2563EB" },
  pending: { label: "Chờ Manager duyệt", tone: "info", hex: "#2563EB" },
  approved: { label: "Đã duyệt", tone: "success", hex: "#059669" },
  rejected: { label: "Bị từ chối", tone: "danger", hex: "#DC2626" },
  rejected_peer: { label: "Đồng nghiệp từ chối", tone: "danger", hex: "#DC2626" },
  rejected_employee: { label: "Đồng nghiệp từ chối", tone: "danger", hex: "#DC2626" },
  cancelled: { label: "Đã hủy", tone: "neutral", hex: "#64748B" },
  expired: { label: "Hết hạn", tone: "neutral", hex: "#94A3B8" },
};

export const ATTENDANCE_STATUS = {
  on_time: { label: "Đúng giờ", tone: "success", code: "On-Time" },
  late: { label: "Đi trễ", tone: "warning", code: "Late" },
  early_departure: { label: "Về sớm", tone: "warning", code: "Early-Departure" },
  absent: { label: "Vắng mặt", tone: "danger", code: "Absent" },
  missing_checkout: { label: "Missing-Checkout", tone: "danger", code: "Missing-Checkout" },
  on_leave: { label: "Nghỉ phép", tone: "info", code: "On-Leave" },
  upcoming: { label: "Chưa diễn ra", tone: "neutral", code: "Upcoming" },
  in_progress: { label: "Đang diễn ra", tone: "info", code: "In-Progress" },
  completed: { label: "Đã hoàn thành", tone: "success", code: "Completed" },
};

export function getExchangeStatusInfo(statusKey) {
  const key = String(statusKey || "").toLowerCase();
  return EXCHANGE_STATUS[key] || { label: statusKey || "Chờ xử lý", tone: "neutral" };
}

export function getAttendanceStatusInfo(statusKey) {
  const key = String(statusKey || "").toLowerCase().replace(/[\s-]+/g, "_");
  return ATTENDANCE_STATUS[key] || { label: statusKey || "Chưa chấm công", tone: "neutral" };
}

export const STATUSES = {
  AVAILABILITY: {
    DRAFT: "draft",
    SUBMITTED: "submitted",
  },
  LEAVE: {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    CANCELLED: "cancelled",
  },
  SHIFT_EXCHANGE: {
    PENDING_PEER: "pending_peer",
    PENDING_MANAGER: "pending_manager",
    APPROVED: "approved",
    REJECTED: "rejected",
    CANCELLED: "cancelled",
  },
  OPEN_SHIFT: {
    OPEN: "open",
    CLAIMED: "claimed",
    CANCELLED: "cancelled",
  },
};

export const ALLOWED_TRANSITIONS = {
  availability: {
    draft: ["submitted"],
    submitted: ["submitted"],
  },
  leave: {
    pending: ["approved", "rejected", "cancelled"],
    approved: [],
    rejected: [],
    cancelled: [],
  },
  shiftExchange: {
    pending_peer: ["pending_manager", "rejected", "cancelled"],
    pending_manager: ["approved", "rejected", "cancelled"],
    approved: [],
    rejected: [],
    cancelled: [],
  },
  openShift: {
    open: ["claimed", "cancelled"],
    claimed: [],
    cancelled: [],
  },
};

export function canTransition(entityType, currentStatus, targetStatus) {
  const transitions = ALLOWED_TRANSITIONS[entityType];
  if (!transitions) return false;
  const allowed = transitions[currentStatus];
  if (!allowed) return false;
  return allowed.includes(targetStatus);
}

export function assertTransition(entityType, currentStatus, targetStatus) {
  if (!canTransition(entityType, currentStatus, targetStatus)) {
    throw new Error(
      `Chuyển trạng thái không hợp lệ cho ${entityType}: không thể chuyển từ "${currentStatus}" sang "${targetStatus}".`
    );
  }
}

export default {
  SCHEDULE_STATUS,
  EXCHANGE_STATUS,
  ATTENDANCE_STATUS,
  getExchangeStatusInfo,
  getAttendanceStatusInfo,
  STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  assertTransition,
};

