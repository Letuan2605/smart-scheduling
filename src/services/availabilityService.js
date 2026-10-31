// =============================================================================
// FILE NÀY LÀM GÌ: Dịch vụ đăng ký và tổng hợp khả năng làm việc (US08, US09)
// Loại: Service
// US: US08 (Đăng ký lịch rảnh), US09 (Tổng hợp khả năng làm việc)
// =============================================================================
import httpClient from "./httpClient.js";
import { db } from "./adapters/index.js";
import { mondayOf, addDays, toISO, toVN, startOfDay, getNow } from "../utils/dateUtils.js";
import { getCurrentUser } from "./authService.js";
import { ERROR_CODES, AppError } from "./adapters/errors.js";

const loadDb = (...args) => (db?.loadDb ? db.loadDb(...args) : {});
const getShiftConfig = (...args) => (db?.getShiftConfig ? db.getShiftConfig(...args) : {});
const dbGetWeeklyAvailability = (...args) => (db?.getWeeklyAvailability ? db.getWeeklyAvailability(...args) : {});
const isEmployeeAvailable = (...args) => (db?.isEmployeeAvailable ? db.isEmployeeAvailable(...args) : false);
const saveStaffAvailability = (...args) => (db?.saveStaffAvailability ? db.saveStaffAvailability(...args) : undefined);
const dbSubscribe = (listener) => (db?.subscribe ? db.subscribe(listener) : () => {});

export { isEmployeeAvailable, addDays, toISO };

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

/**
 * Tính toán deadline đăng ký cho một tuần: Thứ Sáu trước tuần đó lúc 23:59:59
 */
export function calculateDeadline(weekMondayIso) {
  const [y, m, d] = weekMondayIso.split("-").map(Number);
  const monday = new Date(y, m - 1, d);
  const deadline = addDays(monday, -3); // Thứ Sáu trước tuần áp dụng
  deadline.setHours(23, 59, 59, 999);
  return deadline;
}

/**
 * Xác định danh tính nhân viên:
 * - Nếu có phiên đăng nhập Staff: suy ra từ session, cấm sửa đổi hồ sơ người khác (FORBIDDEN).
 * - Nếu Quản lý: cho phép tra cứu theo employeeId.
 * - Nếu chạy trong unit test không có session: sử dụng employeeId truyền vào.
 */
function resolveEffectiveEmployeeId(explicitEmployeeId) {
  const sessionUser = getCurrentUser();
  if (sessionUser) {
    if (sessionUser.role === "staff") {
      const selfEmpId = sessionUser.employeeId || sessionUser.id;
      if (explicitEmployeeId && explicitEmployeeId !== selfEmpId) {
        throw new AppError(
          ERROR_CODES.FORBIDDEN,
          "Bạn không có quyền thực hiện thao tác trên hồ sơ nhân viên khác.",
          403
        );
      }
      return { user: sessionUser, employeeId: selfEmpId };
    }
    // Nếu là Quản lý, được phép xem theo mã nhân viên chỉ định
    return { user: sessionUser, employeeId: explicitEmployeeId || null };
  }
  return { user: null, employeeId: explicitEmployeeId || null };
}

/**
 * Lấy thông tin đăng ký lịch rảnh của nhân viên cho một tuần (US08 - Staff)
 * @param {object} params { weekMonday, employeeId }
 */
export async function getMyAvailability(params = {}) {
  const { weekMonday, employeeId: paramEmpId } = params;
  const { employeeId } = resolveEffectiveEmployeeId(paramEmpId);

  if (!USE_MOCK) {
    return httpClient.get("/availability", { params: { weekMonday, employeeId } }).then((r) => r.data);
  }

  const now = getNow();
  let targetMondayIso = weekMonday;

  if (!targetMondayIso) {
    const curMon = mondayOf(startOfDay(now));
    const nextMon = addDays(curMon, 7);
    targetMondayIso = toISO(nextMon);
  }

  const [y, m, d] = targetMondayIso.split("-").map(Number);
  const targetMonday = new Date(y, m - 1, d);
  const deadline = calculateDeadline(targetMondayIso);
  const isPastDeadline = now.getTime() > deadline.getTime();

  const dbInstance = loadDb();
  const shiftConfig = getShiftConfig();
  const shifts = (shiftConfig?.shifts || [
    { id: "morning", name: "Sáng", startTime: "06:00", endTime: "14:00" },
    { id: "afternoon", name: "Chiều", startTime: "14:00", endTime: "22:00" },
    { id: "evening", name: "Tối", startTime: "22:00", endTime: "06:00" },
  ]).filter((s) => s.active !== false);

  const days = DAY_NAMES.map((name, i) => {
    const dateObj = addDays(targetMonday, i);
    const dateIso = toISO(dateObj);
    return {
      dayIndex: i,
      dayName: name,
      dateIso,
      dateVn: toVN(dateIso).slice(0, 5), // 'dd/mm'
    };
  });

  const record = (dbInstance.availabilities || []).find(
    (a) => a.employeeId === employeeId && a.weekMonday === targetMondayIso
  );

  const sunday = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sunday))}`;

  return {
    id: record?.id || `avail_${employeeId}_${targetMondayIso}`,
    type: "availability",
    employeeId,
    weekMonday: targetMondayIso,
    weekLabel,
    deadlineAt: deadline.toISOString(),
    isPastDeadline,
    isLocked: isPastDeadline,
    status: record?.status || (record?.submittedAt ? "submitted" : "draft"),
    version: record?.version || 1,
    submittedAt: record?.submittedAt || null,
    updatedAt: record?.updatedAt || record?.submittedAt || null,
    slots: record?.slots || {},
    shifts,
    days,
    logs: record?.logs || [],
  };
}

/**
 * Lưu đăng ký lịch rảnh của nhân viên cho một tuần (US08 - Staff)
 * @param {object} payload { employeeId, weekMonday, slots, expectedVersion }
 */
export async function saveMyAvailability(payload = {}) {
  const { employeeId: paramEmpId, weekMonday, slots, expectedVersion } = payload;
  const { user, employeeId } = resolveEffectiveEmployeeId(paramEmpId);

  if (!employeeId) {
    throw new AppError(ERROR_CODES.FORBIDDEN, "Không xác định được danh tính nhân viên.", 403);
  }
  if (!weekMonday) {
    throw new AppError(ERROR_CODES.VALIDATION_ERROR, "Chưa chọn tuần làm việc.", 422);
  }

  const now = getNow();
  const deadline = calculateDeadline(weekMonday);
  if (now.getTime() > deadline.getTime()) {
    throw new AppError(
      ERROR_CODES.DEADLINE_EXCEEDED,
      "Đã hết hạn đăng ký cho tuần này (Hạn chót: 23:59:59 Thứ Sáu trước tuần làm việc).",
      400
    );
  }

  if (!USE_MOCK) {
    return httpClient.put("/availability", { employeeId, weekMonday, slots, expectedVersion }).then((r) => r.data);
  }

  const record = saveStaffAvailability(employeeId, weekMonday, slots, {
    expectedVersion,
    userId: user?.userId || user?.id,
  });

  return {
    ok: true,
    data: record,
    ...record,
  };
}

/**
 * Lấy tổng hợp khả năng làm việc của toàn bộ nhân viên theo tuần cho Manager (US09)
 */
export function getWeeklyStaffAvailability(weekMondayIso) {
  return dbGetWeeklyAvailability(weekMondayIso);
}

/**
 * Đăng ký nhận thông báo khi dữ liệu trong db.js thay đổi (pub/sub)
 */
export function subscribeAvailability(listener) {
  return dbSubscribe(listener);
}

/**
 * Đếm số ca rảnh, bận và chưa chọn từ dữ liệu slots (dùng chung cho Manager và Staff)
 * @param {object} slots - Đối tượng slots dạng { "0_Sáng": "available", ... }
 * @param {number} totalSlots - Tổng số ca trong tuần (mặc định 21)
 * @returns {{ available: number, busy: number, unselected: number }}
 */
export function countAvailabilitySlots(slots = {}, totalSlots = 21) {
  const values = Object.values(slots || {});
  const available = values.filter((v) => v === "available").length;
  const busy = values.filter((v) => v === "busy").length;
  const unselected = Math.max(0, totalSlots - available - busy);
  return {
    available,
    busy,
    unselected,
  };
}

export default {
  getMyAvailability,
  saveMyAvailability,
  getWeeklyStaffAvailability,
  subscribeAvailability,
  calculateDeadline,
  isEmployeeAvailable,
  countAvailabilitySlots,
};
