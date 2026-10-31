// =============================================================================
// File: src/services/notificationService.js
// Tầng: Dịch Vụ Thông Báo (Notifications Service)
// =============================================================================

import {
  getMockNotifications,
  markMockNotificationAsRead,
  markAllMockNotificationsAsRead,
} from "../mocks/notificationMock.js";

/**
 * Lấy danh sách thông báo của người dùng hiện tại
 */
export async function getNotifications(params = {}) {
  return getMockNotifications(params);
}

/**
 * Đánh dấu thông báo là đã đọc
 */
export async function markAsRead(id) {
  // BACKEND: Đánh dấu thông báo đã đọc trong bảng notifications
  return markMockNotificationAsRead(id);
}

/**
 * Đánh dấu toàn bộ thông báo là đã đọc
 */
export async function markAllAsRead() {
  // BACKEND: Đánh dấu toàn bộ thông báo đã đọc của user trong bảng notifications
  return markAllMockNotificationsAsRead();
}

export default {
  getNotifications,
  markAsRead,
  markAllAsRead,
};
