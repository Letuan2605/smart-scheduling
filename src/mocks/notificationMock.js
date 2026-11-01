/**
 * File: src/mocks/notificationMock.js
 * Dữ liệu thông báo mẫu (Static Mock Data)
 */

let mockNotifications = [
  {
    id: "NOTIF-001",
    title: "Đơn xin nghỉ phép mới",
    content: "Trần Thị Bích gửi đơn xin nghỉ ca sáng Thứ 7 (31/10/2026).",
    type: "leave",
    link: "/manager/leave",
    created_at: "2026-10-31T08:00:00Z",
    is_read: false,
    read_at: null,
  },
  {
    id: "NOTIF-002",
    title: "Yêu cầu đổi ca chờ duyệt",
    content: "Lê Minh Cường và Hoàng Văn Nam gửi yêu cầu đổi ca trực Thứ 6.",
    type: "exchange",
    link: "/manager/shift-exchange",
    created_at: "2026-10-31T07:30:00Z",
    is_read: false,
    read_at: null,
  },
  {
    id: "NOTIF-003",
    title: "Đăng ký lịch rảnh tuần mới",
    content: "Vũ Minh Thảo đã nộp đăng ký lịch rảnh tuần sau.",
    type: "availability",
    link: "/manager/availability",
    created_at: "2026-10-30T17:00:00Z",
    is_read: true,
    read_at: "2026-10-30T17:05:00Z",
  },
];

export function getMockNotifications() {
  return JSON.parse(JSON.stringify(mockNotifications));
}

export function markNotificationAsReadMock(id) {
  // BACKEND: Đánh dấu thông báo đã đọc trong bảng notifications
  const notif = mockNotifications.find((n) => n.id === id);
  if (notif) {
    notif.is_read = true;
    notif.read_at = new Date().toISOString();
  }
  return { success: true, id };
}

export const markMockNotificationAsRead = markNotificationAsReadMock;

export function markAllMockNotificationsAsRead() {
  mockNotifications.forEach((n) => {
    n.is_read = true;
    n.read_at = new Date().toISOString();
  });
  return { success: true };
}

export function addMockNotification(notif) {
  const newNotif = {
    id: `NOTIF-${String(Date.now()).slice(-4)}`,
    title: notif.title || "Thông báo",
    content: notif.content || "",
    type: notif.type || "system",
    link: notif.link || "/manager/schedule",
    created_at: new Date().toISOString(),
    is_read: false,
    read_at: null,
    recipientRole: notif.recipientRole || "manager",
    recipientId: notif.recipientId || null,
    ...notif,
  };
  mockNotifications.unshift(newNotif);
  return newNotif;
}

export default {
  mockNotifications,
  getMockNotifications,
  addMockNotification,
  markNotificationAsReadMock,
  markMockNotificationAsRead,
  markAllMockNotificationsAsRead,
};

