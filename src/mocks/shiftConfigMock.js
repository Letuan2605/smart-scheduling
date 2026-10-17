// Giả lập backend /shift-config bằng localStorage (dùng khi VITE_USE_MOCK !== "false").
// Chưa lưu gì thì trả {} -> trang tự dùng cấu hình mặc định.
const KEY = "SMART_SCHEDULING_SHIFT_CONFIG_V3";

export function getSavedShiftConfig() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

export function saveShiftConfigData(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Failed to save shift config to localStorage:", err);
  }
}