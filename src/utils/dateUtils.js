// =============================================================================
// File: src/utils/dateUtils.js
// Tầng: Tiện ích (Utils) - Các hàm xử lý ngày tháng thuần (Pure Functions)
// Liên quan: Dùng chung toàn bộ hệ thống (Lịch, Chấm công, Đổi ca, Nghỉ phép)
// =============================================================================

/**
 * Đưa đối tượng ngày về 00:00:00.000 đầu ngày.
 * @param {Date|string} date Ngày đầu vào
 * @returns {Date} Đối tượng Date ở thời điểm bắt đầu ngày
 */
export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Tìm ngày Thứ 2 đầu tuần của ngày được truyền vào.
 * @param {Date|string} date Ngày đầu vào
 * @returns {Date} Đối tượng Date tương ứng Thứ 2 đầu tuần (00:00:00)
 */
export function mondayOf(date = new Date()) {
  const d = startOfDay(date);
  const day = (d.getDay() + 6) % 7; // Thứ 2 = 0, ..., Chủ nhật = 6
  d.setDate(d.getDate() - day);
  return d;
}

/**
 * Cộng hoặc trừ số ngày vào một ngày cụ thể.
 * @param {Date|string} date Ngày gốc
 * @param {number} days Số ngày cần cộng (hoặc trừ nếu âm)
 * @returns {Date} Đối tượng Date mới sau khi cộng ngày
 */
export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Chuyển đối tượng ngày thành chuỗi chuẩn ISO YYYY-MM-DD.
 * @param {Date|string} date Ngày đầu vào
 * @returns {string} Chuỗi ngày định dạng YYYY-MM-DD
 */
export function toISO(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Chuyển chuỗi YYYY-MM-DD thành định dạng hiển thị tiếng Việt DD/MM/YYYY.
 * @param {string} isoString Chuỗi YYYY-MM-DD
 * @returns {string} Chuỗi định dạng DD/MM/YYYY
 */
export function formatDateVN(isoString) {
  if (!isoString || typeof isoString !== "string") return "";
  const parts = isoString.split("-");
  if (parts.length !== 3) return isoString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const toVN = formatDateVN;

const STORAGE_KEY_DEMO_NOW = "smart_scheduling_demo_now";
let inMemoryDemoNow = null;

/**
 * Lấy mốc thời gian hiện tại của hệ thống.
 * Trả về thời gian thực của máy tính (hoặc thời gian ghi đè phục vụ thuyết trình/test).
 * @returns {Date}
 */
export function getNow() {
  if (inMemoryDemoNow) {
    return new Date(inMemoryDemoNow);
  }
  if (typeof localStorage !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DEMO_NOW);
      if (saved) return new Date(saved);
    } catch {
      /* ignore */
    }
  }
  return new Date();
}

/**
 * Ghi đè mốc thời gian phục vụ demo / test.
 * @param {string|Date} isoOrDate
 */
export function setDemoNow(isoOrDate) {
  const d = new Date(isoOrDate);
  inMemoryDemoNow = d;
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_DEMO_NOW, d.toISOString());
    } catch {
      /* ignore */
    }
  }
}

/**
 * Xóa mốc thời gian demo, đưa hệ thống về thời gian thực máy tính.
 */
export function clearDemoNow() {
  inMemoryDemoNow = null;
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.removeItem(STORAGE_KEY_DEMO_NOW);
    } catch {
      /* ignore */
    }
  }
}
