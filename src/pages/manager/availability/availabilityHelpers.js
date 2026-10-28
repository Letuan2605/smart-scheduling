// =============================================================================
// FILE NÀY LÀM GÌ: Hằng số danh mục và hàm tiện ích đọc trạng thái ca cho US09
// Tầng: Helper / UI Utilities
// Liên quan: US09 (Quản lý Khả năng làm việc của nhân viên)
// =============================================================================

export const ROLE_OPTIONS = [
  { value: "all", label: "Tất cả vai trò" },
  { value: "Shift_Leader", label: "Quản lý ca" },
  { value: "Barista", label: "Pha chế" },
  { value: "Cashier", label: "Thu ngân" },
  { value: "Waiter", label: "Phục vụ" },
];

export const STATUS_TABS = [
  ["all", "Tất cả"],
  ["registered", "Đã đăng ký"],
  ["unregistered", "Chưa đăng ký"],
];

/**
 * Đọc trạng thái từng ca làm việc của nhân viên từ dữ liệu slots
 * @param {object} emp - Đối tượng nhân viên kèm slots đăng ký
 * @param {number} dayIndex - Thứ tự ngày trong tuần (0..6 tương ứng T2..CN)
 * @param {string} shiftName - Tên ca ("Sáng", "Chiều", "Tối")
 * @returns {"available" | "busy" | "unregistered"} Trạng thái rảnh, bận hoặc chưa đăng ký
 */
export function getSlotStatus(emp, dayIndex, shiftName) {
  if (!emp || !emp.registered) return "unregistered";
  const val = emp.slots?.[`${dayIndex}_${shiftName}`];
  return val === "available" ? "available" : "busy";
}

/**
 * Chuyển đổi mã trạng thái ca sang nhãn hiển thị tiếng Việt
 * @param {"available" | "busy" | "unregistered"} status
 * @returns {"Rảnh" | "Bận" | "Chưa đăng ký"}
 */
export function getSlotLabel(status) {
  if (status === "available") return "Rảnh";
  if (status === "busy") return "Bận";
  return "Chưa đăng ký";
}
