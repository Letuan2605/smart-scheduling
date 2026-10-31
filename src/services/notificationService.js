// =============================================================================
// File: src/services/notificationService.js
// Tầng: Dịch Vụ Thông Báo (Notifications Service - 3-Tier Architecture)
// Nghiệp vụ: Đọc thông báo cá nhân, đánh dấu đã đọc (US / In-app notifications)
// Kiến trúc: Đi qua activeAdapter, hoàn toàn không phụ thuộc trực tiếp vào src/mocks/
// =============================================================================

import activeAdapter from "./adapters/index.js";

/**
 * Lấy danh sách thông báo của người dùng hiện tại (Staff hoặc Manager)
 * @param {Object} params - { limit, unreadOnly }
 * @returns {Promise<Array>}
 */
export async function getNotifications(params = {}) {
  if (activeAdapter.notificationsList) {
    return activeAdapter.notificationsList(params);
  }
  return [];
}

/**
 * Đánh dấu thông báo là đã đọc: PATCH /api/notifications/:id/read
 * @param {string} id
 */
export async function markAsRead(id) {
  if (activeAdapter.notificationMarkRead) {
    return activeAdapter.notificationMarkRead(id);
  }
  return null;
}

/**
 * Đánh dấu toàn bộ thông báo là đã đọc: POST /api/notifications/read-all
 */
export async function markAllAsRead() {
  if (activeAdapter.notificationMarkAllRead) {
    return activeAdapter.notificationMarkAllRead();
  }
  return [];
}

export default {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
