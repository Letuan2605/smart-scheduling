// =============================================================================
// File: src/services/attendanceService.js
// Tầng: Dịch vụ chấm công dùng chung cho Manager và Staff (kết nối Backend Laravel)
// =============================================================================

import httpClient from "./httpClient.js";
import { getCurrentUser } from "./authService.js";
import { getNow, mondayOf, addDays, toISO, toVN } from "../lib/dateUtils.js";
// Chỉ giữ re-export getMockAttendanceRows cho src/lib/calcPayroll.js (chức năng lương ngoài phạm vi)
import { getMockAttendanceRows } from "../mocks/attendanceMock.js";

export { getMockAttendanceRows };

const listeners = new Set();
const DEVICE_ID_STORAGE_KEY = "smart_scheduling_device_id";

/**
 * Tạo hoặc lấy mã định danh thiết bị (UUID) lưu bền vững trên trình duyệt.
 */
export function getOrCreateDeviceId() {
  if (typeof localStorage === "undefined") return "unknown-device";
  let existing = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
  if (existing && existing.trim()) return existing;

  const uuid =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
          const r = (Math.random() * 16) | 0;
          const v = ch === "x" ? r : (r & 0x3) | 0x8;
          return v.toString(16);
        });
  localStorage.setItem(DEVICE_ID_STORAGE_KEY, uuid);
  return uuid;
}

export function notifyAttendanceChange() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error(e);
    }
  });
}

export const subscribeAttendance = (cb) => {
  if (typeof cb === "function") {
    listeners.add(cb);
  }
  return () => {
    listeners.delete(cb);
  };
};

// Bộ nhớ đệm nhẹ cho chip trạng thái chấm công trên thanh tiêu đề (EmployeeLayout / MySchedulePage)
let cachedTodayStatus = { hasShift: false, canCheckIn: false, showChip: false };
let lastTodayFetchAt = 0;

/**
 * Lấy trạng thái chấm công hôm nay (tương thích đồng bộ cho EmployeeLayout & MySchedulePage)
 * và tự động làm mới ngầm từ GET /api/attendance/today.
 */
export function getTodayAttendanceStatus() {
  const user = getCurrentUser();
  const isStaff = user && (user.role === "staff" || user.role === "employee");

  if (isStaff && Date.now() - lastTodayFetchAt > 15000) {
    lastTodayFetchAt = Date.now();
    httpClient
      .get("/attendance/today")
      .then((res) => {
        const shifts = res.data?.shifts || [];
        const active =
          shifts.find((s) => s.can_check_out || (s.check_in_at && !s.check_out_at)) ||
          shifts.find((s) => s.can_check_in) ||
          shifts[0];

        if (!active) {
          cachedTodayStatus = { hasShift: false, canCheckIn: false, showChip: false };
        } else if (active.check_out_at) {
          cachedTodayStatus = { hasShift: true, canCheckIn: false, isCheckedIn: false, isCheckedOut: true, showChip: false };
        } else if (active.check_in_at) {
          cachedTodayStatus = {
            hasShift: true,
            canCheckIn: false,
            isCheckedIn: true,
            showChip: true,
            label: `Đang làm ${active.shiftName} (${active.startTime})`,
            tone: "success",
          };
        } else if (active.can_check_in) {
          cachedTodayStatus = {
            hasShift: true,
            canCheckIn: true,
            isCheckedIn: false,
            showChip: true,
            shiftName: active.shiftName,
            startTime: active.startTime,
            label: `Sẵn sàng check-in ${active.shiftName} (${active.startTime})`,
            tone: "warning",
          };
        } else {
          cachedTodayStatus = { hasShift: true, canCheckIn: false, isCheckedIn: false, showChip: false };
        }
        notifyAttendanceChange();
      })
      .catch(() => {
        // Bỏ qua lỗi nền khi lấy chip trạng thái
      });
  }

  return cachedTodayStatus;
}

/**
 * [Staff] Lấy ca hôm nay + trạng thái check-in/out + cấu hình vị trí GPS cửa hàng.
 * Endpoint: GET /api/attendance/today
 */
export async function getTodayAttendance() {
  const res = await httpClient.get("/attendance/today");
  return res.data;
}

/**
 * Lấy cấu hình cửa hàng phục vụ hiển thị GPS (từ /attendance/today).
 */
export async function getAttendanceConfig() {
  const data = await getTodayAttendance();
  return data?.store_config || null;
}

/**
 * [Staff] Thực hiện check-in ca làm việc bằng multipart/form-data kèm ảnh chụp trực tiếp & chống gian lận GPS.
 * Endpoint: POST /api/attendance/check-in
 */
export async function checkIn({
  phan_cong_ca_id,
  shift_id,
  lat,
  lng,
  latitude,
  longitude,
  accuracy,
  position_timestamp,
  device_id,
  anh,
} = {}) {
  const formData = new FormData();
  formData.append("phan_cong_ca_id", String(phan_cong_ca_id ?? shift_id ?? ""));
  const finalLat = lat ?? latitude;
  const finalLng = lng ?? longitude;
  if (finalLat != null) formData.append("lat", String(finalLat));
  if (finalLng != null) formData.append("lng", String(finalLng));
  if (accuracy != null) formData.append("accuracy", String(accuracy));
  if (position_timestamp != null) formData.append("position_timestamp", String(position_timestamp));
  formData.append("device_id", device_id || getOrCreateDeviceId());
  if (anh) {
    formData.append("anh", anh, "check-in.jpg");
  }

  const res = await httpClient.post("/attendance/check-in", formData);
  lastTodayFetchAt = 0;
  notifyAttendanceChange();
  return res.data;
}

/**
 * [Staff] Thực hiện check-out ca làm việc bằng tọa độ GPS (không yêu cầu ảnh).
 * Endpoint: POST /api/attendance/check-out
 */
export async function checkOut({
  phan_cong_ca_id,
  shift_id,
  lat,
  lng,
  latitude,
  longitude,
  accuracy,
  position_timestamp,
  device_id,
} = {}) {
  const res = await httpClient.post("/attendance/check-out", {
    phan_cong_ca_id: phan_cong_ca_id ?? shift_id,
    lat: lat ?? latitude ?? null,
    lng: lng ?? longitude ?? null,
    accuracy: accuracy ?? null,
    position_timestamp: position_timestamp ?? null,
    device_id: device_id || getOrCreateDeviceId(),
  });
  lastTodayFetchAt = 0;
  notifyAttendanceChange();
  return res.data;
}

/**
 * [Manager] Tải ảnh check-in từ endpoint riêng tư qua Bearer token (axios blob) để gắn vào thẻ <img>.
 * Người gọi tự giải phóng URL.revokeObjectURL(url) khi unmount.
 */
export async function fetchAttendancePhotoBlobUrl(phanCongCaId) {
  const res = await httpClient.get(`/manager/attendance/${phanCongCaId}/photo`, {
    responseType: "blob",
  });
  return URL.createObjectURL(res.data);
}

/**
 * [Staff] Lấy lịch sử chấm công của chính nhân viên đang đăng nhập.
 * Endpoint: GET /api/attendance/my?from&to
 */
export async function getAttendance(params = {}) {
  const query = {};
  if (params?.from) query.from = params.from;
  if (params?.to) query.to = params.to;
  const res = await httpClient.get("/attendance/my", { params: query });
  return res.data;
}

/**
 * Quy đổi bộ lọc kỳ (today / week / month / range) sang khoảng ngày from..to chuẩn ISO.
 */
function resolveDateRange(params = {}) {
  const now = getNow();
  const period = params.period || "week";

  if (period === "range" && params.from && params.to) {
    return { from: params.from, to: params.to };
  }
  if (period === "today") {
    const t = params.from || toISO(now);
    return { from: t, to: t };
  }
  if (period === "month") {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return { from: toISO(start), to: toISO(end) };
  }

  // Mặc định: tuần hiện tại (Thứ 2 -> Chủ Nhật)
  const mon = params.from ? new Date(params.from) : mondayOf(now);
  const sun = addDays(mon, 6);
  return { from: toISO(mon), to: toISO(sun) };
}

/**
 * [Manager] Lấy bảng đối soát chấm công + số ca theo từng trạng thái.
 * Endpoint: GET /api/manager/attendance?from&to&nhan_vien_id&status
 */
export async function getAttendanceRecords(params = {}) {
  const { from, to } = resolveDateRange(params);
  const query = { from, to };
  if (params.employeeId && params.employeeId !== "all") {
    query.nhan_vien_id = params.employeeId;
  }
  if (params.status && params.status !== "all") {
    query.status = params.status;
  }

  const res = await httpClient.get("/manager/attendance", { params: query });
  const data = res.data || {};
  return {
    ...data,
    from: data.from || from,
    to: data.to || to,
    periodLabel: data.periodLabel || `Từ ${toVN(from)} - ${toVN(to)}`,
    counts: data.counts || {},
    rows: Array.isArray(data.rows) ? data.rows : [],
    employees: Array.isArray(data.employees) ? data.employees : [],
    roles: Array.isArray(data.roles) ? data.roles : [],
  };
}

/**
 * [Manager] Điều chỉnh hoặc tạo mới bản ghi chấm công cho một ca.
 * Endpoint: PUT /api/manager/attendance/{phan_cong_ca_id}
 */
export async function adjustAttendance(phanCongCaId, payload = {}) {
  const res = await httpClient.put(`/manager/attendance/${phanCongCaId}`, {
    check_in: payload.check_in ?? payload.checkIn ?? "",
    check_out: payload.check_out ?? payload.checkOut ?? "",
    ly_do: payload.ly_do ?? payload.reason ?? "",
  });
  notifyAttendanceChange();
  return res.data;
}

/**
 * [Manager] Lấy lịch sử các lần chỉnh sửa chấm công của một ca.
 * Endpoint: GET /api/manager/attendance/{phan_cong_ca_id}/history
 */
export async function getAttendanceHistory(phanCongCaId) {
  const res = await httpClient.get(`/manager/attendance/${phanCongCaId}/history`);
  const list = res.data?.history || res.data?.data || [];
  return list.map((item) => ({
    ...item,
    before: `${item.inBefore || "—"} – ${item.outBefore || "—"}`,
    after: `${item.inAfter || "—"} – ${item.outAfter || "—"}`,
  }));
}

export const getAttendanceRecordHistory = getAttendanceHistory;

// ---------- Giải trình chấm công (Ngoài phạm vi hiện tại - TODO Backend) ----------
export async function submitExplanation() {
  return { ok: false, message: "Chức năng gửi giải trình chưa được hỗ trợ ở phiên bản hiện tại (TODO)." };
}

export function listMyExplanations() {
  return [];
}

export async function cancelExplanation() {
  return { ok: false, message: "Chức năng hủy giải trình chưa được hỗ trợ ở phiên bản hiện tại (TODO)." };
}

export function listExplanationsForManager() {
  return [];
}

export async function approveExplanation() {
  return { ok: false, message: "Chức năng duyệt giải trình chưa được hỗ trợ ở phiên bản hiện tại (TODO)." };
}

export async function rejectExplanation() {
  return { ok: false, message: "Chức năng từ chối giải trình chưa được hỗ trợ ở phiên bản hiện tại (TODO)." };
}

export default {
  subscribeAttendance,
  notifyAttendanceChange,
  getOrCreateDeviceId,
  fetchAttendancePhotoBlobUrl,
  getTodayAttendanceStatus,
  getTodayAttendance,
  getAttendanceConfig,
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceRecords,
  adjustAttendance,
  getAttendanceHistory,
  getAttendanceRecordHistory,
  submitExplanation,
  listMyExplanations,
  cancelExplanation,
  listExplanationsForManager,
  approveExplanation,
  rejectExplanation,
};
