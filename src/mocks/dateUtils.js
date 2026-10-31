// MOCK-ONLY: xóa khi có backend.
// =============================================================================
// File: src/mocks/dateUtils.js
// Tầng: Kho dữ liệu giả (Mocks) - Quản lý thời gian giả lập demo hệ thống
// Liên quan: Điều khiển đồng hồ hệ thống độc lập cho thuyết trình & kiểm thử tự động
// =============================================================================

import {
  startOfDay,
  mondayOf,
  addDays,
  toISO,
  formatDateVN,
} from "../utils/dateUtils.js";

// Re-export toàn bộ hàm thuần để giữ tính tương thích
export { startOfDay, mondayOf, addDays, toISO, formatDateVN };

const STORAGE_KEY_DEMO_NOW = "smart_scheduling_demo_now";

// Biến lưu mốc thời gian giả lập trên bộ nhớ RAM (cho Node.js và test scripts)
let inMemoryDemoNow = null;

/**
 * Lấy mốc thời gian hiện tại của hệ thống.
 * Mọi hàm nghiệp vụ (hasShiftStarted, tuần đang áp dụng, dữ liệu mẫu, test)
 * đều gọi hàm này thay vì new Date() trực tiếp.
 *
 * @returns {Date} Thời gian giả lập nếu có, hoặc thời gian thực máy tính
 */
export function getNow() {
  if (inMemoryDemoNow) {
    return new Date(inMemoryDemoNow);
  }
  if (typeof localStorage !== "undefined") {
    const saved = localStorage.getItem(STORAGE_KEY_DEMO_NOW);
    if (saved) return new Date(saved);
  }
  return new Date();
}

/**
 * Ghi đè mốc thời gian hiện tại để phục vụ kịch bản demo và kiểm thử tự động.
 * @param {string|Date} isoOrDate Chuỗi ISO hoặc đối tượng Date
 */
export function setDemoNow(isoOrDate) {
  const d = new Date(isoOrDate);
  inMemoryDemoNow = d;
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY_DEMO_NOW, d.toISOString());
  }
}

/**
 * Xóa mốc thời gian demo, đưa hệ thống trở lại thời gian thực của máy tính.
 */
export function clearDemoNow() {
  inMemoryDemoNow = null;
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(STORAGE_KEY_DEMO_NOW);
  }
}
