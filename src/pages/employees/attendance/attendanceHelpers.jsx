// =============================================================================
// FILE NÀY LÀM GÌ: Tiện ích xử lý dữ liệu và định dạng chấm công nhân viên (Staff)
// Loại: Helpers
// US: US24 (Check-in/Check-out), US25/US26 (Lịch sử & Giải trình)
// =============================================================================

export const TIME_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "month", label: "Tháng này" },
  { id: "week", label: "Tuần này" },
];

export const STATUS_MAP = {
  on_time: { label: "Đúng giờ", tone: "success" },
  completed: { label: "Đúng giờ", tone: "success" },
  checked_out: { label: "Đúng giờ", tone: "success" },
  late: { label: "Đi trễ", tone: "warning" },
  early_departure: { label: "Về sớm", tone: "warning" },
  absent: { label: "Vắng mặt", tone: "danger" },
  missing_checkout: { label: "Missing-Checkout", tone: "danger" },
  missing_check_out: { label: "Missing-Checkout", tone: "danger" },
  on_leave: { label: "Nghỉ phép", tone: "neutral" },
  upcoming: { label: "Chưa diễn ra", tone: "neutral" },
  in_progress: { label: "Đang diễn ra", tone: "info" },
  checked_in: { label: "Đang diễn ra", tone: "info" },
};

/**
 * Chuyển ngày sang chuỗi ISO yyyy-mm-dd
 */
export function toIsoDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/**
 * Lấy mốc Thứ 2 của tuần
 */
export function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

/**
 * Định dạng giờ phút hiển thị
 */
export function formatClock(val) {
  if (!val) return "--:--";
  const str = String(val);
  const match = str.match(/(?:T|\s)?(\d{2}:\d{2}(?::\d{2})?)/);
  if (match) return match[1].slice(0, 8);
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? str : d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

/**
 * Định dạng ngày hiển thị tiếng Việt
 */
export function formatDate(val) {
  const d = new Date(String(val).slice(0, 10) + "T00:00:00");
  if (Number.isNaN(d.getTime())) return String(val || "—");
  return d.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

/**
 * Định dạng thời lượng làm việc (phút -> X giờ Y phút)
 */
export function formatDuration(minutes) {
  const safe = Math.max(0, Number(minutes) || 0);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} phút`;
  if (m === 0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
}

/**
 * Bỏ dấu tiếng Việt để tìm kiếm
 */
export function stripAccents(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}
