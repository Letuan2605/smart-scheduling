// =============================================================================
// File: src/domain/statusFlow.js
// Tầng: Miền Nghiệp Vụ (Domain - State Machines)
// Nhiệm vụ: Khai báo máy trạng thái duy nhất cho toàn hệ thống
// Quy tắc: Bất kỳ hành động chuyển trạng thái sai quy tắc phải ném mã lỗi INVALID_STATE
// =============================================================================

import { ERROR_CODES, AppError } from "../services/adapters/errors.js";

/**
 * Danh mục trạng thái của từng loại thực thể
 */
export const STATUSES = {
  // 1. Đăng ký rảnh/bận
  AVAILABILITY: {
    DRAFT: "draft",
    SUBMITTED: "submitted",
  },
  // 2. Nghỉ phép
  LEAVE: {
    PENDING: "pending",
    APPROVED: "approved",
    REJECTED: "rejected",
    CANCELLED: "cancelled",
  },
  // 3. Đổi ca
  SHIFT_EXCHANGE: {
    PENDING_PEER: "pending_peer",
    PENDING_MANAGER: "pending_manager",
    APPROVED: "approved",
    REJECTED: "rejected",
    CANCELLED: "cancelled",
  },
  // 4. Ca trực mở
  OPEN_SHIFT: {
    OPEN: "open",
    CLAIMED: "claimed",
    CANCELLED: "cancelled",
  },
};

/**
 * Bản đồ chuyển đổi trạng thái hợp lệ
 */
export const ALLOWED_TRANSITIONS = {
  availability: {
    draft: ["submitted"],
    submitted: ["submitted"], // Cho phép cập nhật lại trước hạn chót
  },
  leave: {
    pending: ["approved", "rejected", "cancelled"],
    approved: [], // Trạng thái kết thúc
    rejected: [], // Trạng thái kết thúc
    cancelled: [], // Trạng thái kết thúc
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

/**
 * Kiểm tra xem việc chuyển trạng thái có hợp lệ hay không
 * @param {string} entityType - "availability" | "leave" | "shiftExchange" | "openShift"
 * @param {string} currentStatus
 * @param {string} targetStatus
 * @returns {boolean}
 */
export function canTransition(entityType, currentStatus, targetStatus) {
  const transitions = ALLOWED_TRANSITIONS[entityType];
  if (!transitions) return false;
  const allowed = transitions[currentStatus];
  if (!allowed) return false;
  return allowed.includes(targetStatus);
}

/**
 * Xác thực việc chuyển trạng thái, nếu vi phạm sẽ ném mã lỗi INVALID_STATE
 * @param {string} entityType - "availability" | "leave" | "shiftExchange" | "openShift"
 * @param {string} currentStatus
 * @param {string} targetStatus
 * @throws {AppError} INVALID_STATE (HTTP 400)
 */
export function assertTransition(entityType, currentStatus, targetStatus) {
  if (!canTransition(entityType, currentStatus, targetStatus)) {
    throw new AppError(
      ERROR_CODES.INVALID_STATE,
      `Chuyển trạng thái không hợp lệ cho ${entityType}: không thể chuyển từ "${currentStatus}" sang "${targetStatus}".`,
      400
    );
  }
}

export default {
  STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  assertTransition,
};
