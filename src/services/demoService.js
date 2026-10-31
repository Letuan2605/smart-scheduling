// =============================================================================
// File: src/services/demoService.js
// Tầng: Dịch vụ (Service) - Quản lý chức năng demo hệ thống
// Liên quan: Dành riêng cho màn hình Quản lý đặt lại dữ liệu mẫu khi thuyết trình
// =============================================================================

import { db } from "./adapters/index.js";

/**
 * Đặt lại toàn bộ dữ liệu demo về trạng thái ban đầu và làm mới trình duyệt.
 *
 * Điều kiện: Người dùng bấm xác nhận đặt lại trong giao diện.
 * Dữ liệu bị đổi: Xóa sạch toàn bộ key localStorage của ứng dụng (lịch, đổi ca, nghỉ phép, demo time),
 * đưa database giả lập trở về seed data ban đầu.
 */
export function resetDemo() {
  if (db?.resetDemoData) {
    db.resetDemoData();
  }
}
