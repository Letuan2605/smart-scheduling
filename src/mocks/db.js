// MOCK-ONLY: xóa khi có backend.
import {
  getNow,
  setDemoNow as baseSetDemoNow,
  clearDemoNow as baseClearDemoNow,
  startOfDay,
  mondayOf,
  addDays,
  toISO,
} from "./dateUtils.js";
import { assertTransition } from "../domain/statusFlow.js";
import { ERROR_CODES, AppError } from "../services/adapters/errors.js";

// =============================================================================
// SEED_VERSION: Phiên bản dữ liệu mẫu (Seed Data Version - US25/US27/US28)
// Tăng phiên bản này mỗi khi sửa cấu trúc initialData hoặc quy tắc sinh hạt giống.
// v1: Khởi tạo DB SSOT tập trung ban đầu (1 key SMART_SCHEDULING_DB_V1).
// v2: Bổ sung 3 loại đơn đổi ca A/B/C và tính ngày động theo getNow().
// v3: Thêm trạng thái Upcoming & In-Progress, sửa mẫu số tỷ lệ ca hoàn thành (US22).
// v4: Tách tài khoản users và nhân sự employees, lưu DATA_VERSION (Phase A fix).
// v5: Thêm notifications collection, chuẩn hóa bản ghi availability theo mô hình C1.
// =============================================================================
export const SEED_VERSION = 3;
export const DATA_VERSION = 5;

export function setDemoNow(isoOrDate) {
  baseSetDemoNow(isoOrDate);
  const now = getNow();
  const newMondayIso = toISO(mondayOf(startOfDay(now)));
  if (state && state.seedWeekMonday && state.seedWeekMonday !== newMondayIso) {
    state = initDb(now);
  } else {
    notifyListeners();
  }
}

export function clearDemoNow() {
  baseClearDemoNow();
  const now = getNow();
  const newMondayIso = toISO(mondayOf(startOfDay(now)));
  if (state && state.seedWeekMonday && state.seedWeekMonday !== newMondayIso) {
    state = initDb(now);
  } else {
    notifyListeners();
  }
}

export { getNow, startOfDay, mondayOf, addDays, toISO };
import { initialLeaveRequests, initialExchangeRequests, buildInitialOpenShifts, initialShiftTemplates, buildInitialLeaveRequests, buildInitialExchangeRequests, initialEmployees, initialUsers } from "./initialData.js";
export { buildInitialLeaveRequests, buildInitialExchangeRequests, initialUsers };
// =============================================================================
// SMART SCHEDULING - SINGLE SOURCE OF TRUTH (SỔ CÁI CHUNG TOÀN HỆ THỐNG)
// File: src/mocks/db.js
//
// Dữ liệu GỐC duy nhất:
// 1. employees (hồ sơ, lương giờ, hợp đồng, trạng thái, tài khoản)
// 2. shiftConfig (danh mục ca, hệ số ca, ràng buộc, cấu hình chung)
// 3. schedules (phân công ca tuần, trạng thái xác nhận)
// 4. attendance (chấm công vào/ra thô, điều chỉnh, lịch sử)
// 5. payrollLocks (kỳ lương đã chốt)
// 6. leaves (đơn nghỉ phép)
// 7. openShifts (ca trực mở)
//
// MỌI DỮ LIỆU TỔNG HỢP (giờ làm, bảng lương, dashboard) đều được TÍNH ĐỘNG từ dữ liệu gốc.
// =============================================================================

export const DB_STORAGE_KEY = "SMART_SCHEDULING_DB_V1";

// ---------- Tiện ích ngày giờ ----------
export const pad = (n) => String(n).padStart(2, "0");
// toISO imported from dateUtils
export const toVN = (iso) => {
  if (!iso || !iso.includes("-")) return iso || "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
export const toMin = (hhmm) => {
  if (!hhmm || !String(hhmm).includes(":")) return null;
  const [h, m] = String(hhmm).split(":").map(Number);
  return h * 60 + m;
};
export const fmtMin = (min) => {
  if (min == null) return "—";
  return `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
};
export const hoursOf = (min) => Math.round(min / 6) / 10; // phút -> giờ, 1 chữ số lẻ

// Date helpers imported from dateUtils

// Định nghĩa ca mặc định
export const SHIFT_DEFS = {
  "Sáng": { start: "06:00", end: "12:00", night: false, multiplier: 1.0 },
  "Chiều": { start: "12:00", end: "17:00", night: false, multiplier: 1.0 },
  "Tối": { start: "17:00", end: "22:00", night: true, multiplier: 1.2 },
};
export const SHIFT_NAMES = Object.keys(SHIFT_DEFS);

// Lịch cố định theo thứ trong tuần (0 = Thứ 2 ... 6 = Chủ nhật)
export const WEEKLY_PATTERN = {
  NV001: { 0: "Sáng", 1: "Tối", 3: "Sáng", 5: "Tối", 6: "Sáng" },
  NV002: { 0: "Chiều", 2: "Tối", 4: "Chiều", 5: "Sáng", 6: "Chiều" },
  NV003: { 1: "Sáng", 2: "Sáng", 4: "Chiều", 6: "Tối" },
  NV004: { 0: "Tối", 3: "Tối", 4: "Sáng", 5: "Chiều" },
  NV005: { 2: "Chiều", 3: "Chiều", 5: "Sáng", 6: "Sáng" },
  NV007: { 0: "Sáng", 1: "Sáng", 2: "Chiều", 4: "Sáng", 5: "Chiều" },
  NV008: { 0: "Tối", 1: "Chiều", 2: "Tối", 3: "Tối", 4: "Tối", 6: "Tối" },
};

// Mapping Vai trò hiển thị <-> Role_Tag hệ thống
export function roleToTag(role) {
  if (role === "Pha chế") return "Barista";
  if (role === "Thu ngân") return "Cashier";
  if (role === "Quản lý ca" || role === "Quản lý") return "Shift_Leader";
  return "Waiter";
}
export function tagToRole(roleTag) {
  if (roleTag === "Barista") return "Pha chế";
  if (roleTag === "Cashier") return "Thu ngân";
  if (roleTag === "Shift_Leader") return "Quản lý ca";
  return "Phục vụ";
}

// 5 nhân viên mặc định của hệ thống
// 8 nhân viên mặc định của hệ thống (US09, US11, US15, US18, US25)
const defaultEmployees = initialEmployees;

// Cấu hình ca và ràng buộc mặc định
const defaultShiftConfig = {
  templates: initialShiftTemplates,
  shifts: [
    { id: "shift_1", name: "Sáng", start: "06:00", end: "12:00", multiplier: 1.0, active: true },
    { id: "shift_2", name: "Chiều", start: "12:00", end: "17:00", multiplier: 1.0, active: true },
    { id: "shift_3", name: "Tối", start: "17:00", end: "22:00", multiplier: 1.2, active: true },
  ],
  constraints: [
    { id: "max_hours_week", name: "Giờ làm tối đa trong tuần", value: 48, unit: "giờ", enabled: true, hard: true },
    { id: "min_rest_between_shifts", name: "Khoảng nghỉ tối thiểu giữa 2 ca", value: 12, unit: "giờ", enabled: true, hard: true },
    { id: "max_consecutive_days", name: "Số ngày làm việc liên tục tối đa", value: 6, unit: "ngày", enabled: true, hard: true },
    { id: "fair_hours_distribution", name: "Phân bổ giờ làm công bằng", enabled: true, hard: false },
    { id: "fair_weekend_distribution", name: "Chia đều ca làm việc cuối tuần", enabled: true, hard: false },
  ],
  generalSettings: {
    gracePeriodMin: 5,
    registrationDeadline: "T6 18:00",
    holidays: [
      { date: "2026-01-01", multiplier: 1.5, name: "Tết Dương lịch" },
      { date: "2026-04-30", multiplier: 1.5, name: "Giải phóng miền Nam" },
      { date: "2026-05-01", multiplier: 1.5, name: "Quốc tế Lao động" },
      { date: "2026-09-02", multiplier: 1.5, name: "Quốc khánh" },
    ],
  },
};

// Khởi tạo lịch tuần ban đầu từ WEEKLY_PATTERN
/**
 * Kiểm tra nhân viên có đăng ký "Rảnh" (available) cho ca làm việc hay không (US08/US09/US11).
 * Điều kiện trả về true:
 * - Nhân viên có bản ghi đăng ký trong db.availabilities ở tuần chỉ định (weekKey).
 * - Ô ca `${dayIndex}_${shiftName}` có giá trị chính xác là "available".
 * Trả về false nếu: nhân viên chưa đăng ký, đăng ký bận ("busy"), hoặc không tìm thấy dữ liệu.
 *
 * @param {string} employeeId - Mã nhân viên (ví dụ: "NV001")
 * @param {string|Date} [weekKey] - Ngày Thứ 2 của tuần (ISO "YYYY-MM-DD") hoặc Date; mặc định tuần hiện tại
 * @param {number|string} dayIndex - Thứ tự ngày trong tuần (0: T2, ..., 6: CN hoặc "T2".."CN")
 * @param {string} shiftName - Tên ca ("Sáng", "Chiều", "Tối" hoặc "morning", "afternoon", "evening")
 * @param {Array} [explicitAvailabilities] - Mảng dữ liệu lịch rảnh truyền trực tiếp (tùy chọn)
 * @returns {boolean} true nếu nhân viên rảnh vào ca đó, ngược lại false
 */
export function isEmployeeAvailable(employeeId, weekKey, dayIndex, shiftName, explicitAvailabilities) {
  if (!employeeId) return false;
  const availList = explicitAvailabilities || (loadDb().availabilities || []);

  let targetWeekMonday;
  if (!weekKey) {
    targetWeekMonday = toISO(mondayOf(startOfDay(getNow())));
  } else if (typeof weekKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(weekKey)) {
    targetWeekMonday = toISO(mondayOf(startOfDay(new Date(weekKey))));
  } else if (weekKey instanceof Date) {
    targetWeekMonday = toISO(mondayOf(startOfDay(weekKey)));
  } else {
    targetWeekMonday = toISO(mondayOf(startOfDay(getNow())));
  }

  let record = availList.find(
    (a) => a.employeeId === employeeId && (a.weekMonday === weekKey || a.weekMonday === targetWeekMonday)
  );

  if (!record && !weekKey) {
    const nextMon = toISO(addDays(mondayOf(startOfDay(getNow())), 7));
    record = availList.find(
      (a) => a.employeeId === employeeId && a.weekMonday === nextMon
    );
  }

  if (!record || !record.slots) return false;

  const dayIndexMap = { T2: 0, T3: 1, T4: 2, T5: 3, T6: 4, T7: 5, CN: 6 };
  const dIdx = typeof dayIndex === "number" ? dayIndex : dayIndexMap[dayIndex] ?? dayIndex;

  const shiftNameMap = {
    morning: "Sáng",
    afternoon: "Chiều",
    evening: "Tối",
    "Sáng": "Sáng",
    "Chiều": "Chiều",
    "Tối": "Tối",
  };
  const sName = shiftNameMap[shiftName] || shiftName;

  return record.slots[`${dIdx}_${sName}`] === "available";
}

// Khởi tạo lịch tuần ban đầu từ WEEKLY_PATTERN (US11: tôn trọng lịch rảnh US08/US09)
export function generateInitialScheduleDict(employees = defaultEmployees, weekKey, explicitAvailabilities) {
  const sched = {};
  const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  dayKeys.forEach((d) => {
    sched[`morning_${d}`] = { shiftId: "morning", dayId: d, assigned: [] };
    sched[`afternoon_${d}`] = { shiftId: "afternoon", dayId: d, assigned: [] };
    sched[`evening_${d}`] = { shiftId: "evening", dayId: d, assigned: [] };
  });

  const empMap = Object.fromEntries(employees.map((e) => [e.id, e]));
  Object.entries(WEEKLY_PATTERN).forEach(([empId, pattern]) => {
    const emp = empMap[empId];
    if (!emp) return;
    // US11: Chỉ gán nhân viên có status "Đang làm việc"
    if (!emp || emp.status !== "Đang làm việc") return;

    Object.entries(pattern).forEach(([dIndexStr, shiftName]) => {
      const dIndex = Number(dIndexStr);
      const dayKey = dayKeys[dIndex];
      if (!dayKey) return;

      // US11: Tôn trọng lịch rảnh - nhân viên bận hoặc chưa đăng ký không được xếp
      if (!isEmployeeAvailable(emp.id, weekKey, dIndex, shiftName, explicitAvailabilities)) return;

      const shiftKey =
        shiftName === "Sáng"
          ? `morning_${dayKey}`
          : shiftName === "Chiều"
          ? `afternoon_${dayKey}`
          : `evening_${dayKey}`;
      if (sched[shiftKey]) {
        sched[shiftKey].assigned.push(emp.id);
      }
    });
  });
  return sched;
}

// Khởi tạo danh sách chấm công 4 tuần (3 tuần trước + tuần hiện tại)
export function buildInitialAttendance(employees = defaultEmployees, baseDate = getNow()) {
  const now = new Date(baseDate);
  const currentMonday = mondayOf(startOfDay(now));
  const first = addDays(currentMonday, -21); // 3 tuần trước
  const list = [];
  const empList = employees || defaultEmployees;

  // Ngày Thứ 6 & Thứ 7 của tuần hiện tại (được duyệt nghỉ phép mẫu)
  const friCurrentIso = toISO(addDays(currentMonday, 4));
  const satCurrentIso = toISO(addDays(currentMonday, 5));

  // 4 tuần = 28 ngày (3 tuần quá khứ + 1 tuần hiện tại)
  for (let n = 0; n < 28; n++) {
    const day = addDays(first, n);
    const iso = toISO(day);
    const dayIndex = (day.getDay() + 6) % 7;

    empList.forEach((emp, ei) => {
      const pattern = WEEKLY_PATTERN[emp.id] ?? {};
      const shiftName = pattern[dayIndex];
      if (!shiftName) return;

      const def = SHIFT_DEFS[shiftName];
      if (!def) return;

      const sMin = toMin(def.start);
      const eMin = toMin(def.end);

      const shiftStart = new Date(day);
      shiftStart.setHours(Math.floor(sMin / 60), sMin % 60, 0, 0);

      const shiftEnd = new Date(day);
      shiftEnd.setHours(Math.floor(eMin / 60), eMin % 60, 0, 0);

      const seed = (ei * 7 + n * 3) % 29;

      let checkInMin = null;
      let checkOutMin = null;
      let onLeave = false;

      // Kiểm tra đơn nghỉ phép đã duyệt mẫu:
      // NV002 nghỉ chiều Thứ 6 (LV-2026-004), NV005 nghỉ sáng Thứ 7 (LV-2026-003)
      if (iso === friCurrentIso && emp.id === "NV002" && shiftName === "Chiều") {
        onLeave = true;
      } else if (iso === satCurrentIso && emp.id === "NV005" && shiftName === "Sáng") {
        onLeave = true;
      } else if (shiftEnd <= now) {
        // 1. Ca đã hoàn thành trong quá khứ: có đủ đúng giờ, trễ, sớm, vắng, quên check-out
        const absent = seed === 7;
        const missing = !absent && seed === 13;
        const late = absent ? 0 : [0, 0, 5, 0, 10, 0, 15, 0][seed % 8];
        const early = absent || missing ? 0 : [0, 0, 0, 5, 0, 0, 0, 20][(seed + 3) % 8];
        const extra = absent || missing ? 0 : [0, 10, 0, 0, 15, 0, 0, 0][(seed + 5) % 8];

        checkInMin = absent ? null : sMin + late;
        checkOutMin = absent || missing ? null : eMin - early + extra;
      } else if (shiftStart <= now && now < shiftEnd) {
        // 2. Ca đang diễn ra hôm nay: đã check-in, chưa check-out
        const late = [0, 0, 5, 0, 10, 0][seed % 6];
        checkInMin = sMin + late;
        checkOutMin = null;
      } else {
        // 3. Ca chưa diễn ra trong tương lai: chưa có check-in
        checkInMin = null;
        checkOutMin = null;
      }

      list.push({
        id: `${emp.id}_${iso}_${shiftName}`,
        employeeId: emp.id,
        iso,
        shiftName,
        sMin,
        eMin,
        def,
        checkInMin,
        checkOutMin,
        onLeave,
        adjusted: false,
        adjustmentHistory: [],
      });
    });
  }

  return list;
}

// ==========================================
// CƠ CHẾ PUB / SUB (THÔNG BÁO CHO CÁC TRANG)
// ==========================================
const listeners = new Set();

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const dbSubscribe = subscribe; 
export function notifyListeners() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (err) {
      console.error("Lỗi callback listener trong db.js:", err);
    }
  });
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("smart_scheduling_db_changed"));
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const bc = new BroadcastChannel("smart_scheduling_live_sync");
        bc.postMessage({ type: "db_changed", at: Date.now() });
        bc.close();
      } catch {
        /* ignore */
      }
    }
  }
}

// ==========================================
// STORE DATA & PERSISTENCE
// ==========================================
let state = null;

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key === DB_STORAGE_KEY) {
      resetDbCache();
      listeners.forEach((fn) => {
        try {
          fn();
        } catch {
          /* ignore */
        }
      });
    }
  });
  if (typeof BroadcastChannel !== "undefined") {
    try {
      const bc = new BroadcastChannel("smart_scheduling_live_sync");
      bc.onmessage = () => {
        resetDbCache();
        listeners.forEach((fn) => {
          try {
            fn();
          } catch {
            /* ignore */
          }
        });
      };
    } catch {
      /* ignore */
    }
  }
}

/**
 * Khởi tạo danh sách thông báo ban đầu cho các tài khoản
 */
export function buildInitialNotifications(users = []) {
  const list = [];
  const now = getNow();
  const timeStr = now.toISOString();

  // Thông báo ban đầu cho Manager
  const managers = (users || []).filter((u) => u.role === "manager");
  managers.forEach((m) => {
    list.push({
      id: `NOTIF-INIT-MGR-${m.id}`,
      recipientUserId: m.id,
      title: "Hệ thống Smart Scheduling sẵn sàng",
      message: "Chào mừng Quản lý. Hệ thống phân ca thông minh đã sẵn sàng hoạt động.",
      type: "system",
      link: "/manager/schedule",
      relatedId: null,
      isRead: false,
      createdAt: timeStr,
    });
  });

  // Thông báo ban đầu cho Staff
  const staffs = (users || []).filter((u) => u.role === "staff");
  staffs.forEach((s) => {
    list.push({
      id: `NOTIF-INIT-STF-${s.id}`,
      recipientUserId: s.id,
      title: "Đăng ký khả năng làm việc tuần mới",
      message: "Vui lòng kiểm tra và gửi đăng ký lịch rảnh/bận trước hạn chót Thứ Sáu 23:59:59.",
      type: "availability",
      link: "/employees/availability",
      relatedId: null,
      isRead: false,
      createdAt: timeStr,
    });
  });

  return list;
}

/**
 * Khởi tạo toàn bộ dữ liệu giả lập chuẩn hóa ban đầu theo mốc thời gian getNow().
 * Đảm bảo 3 tuần trước và tuần hiện tại đã công bố (Official).
 * Tuần sau chưa có lịch.
 */
export function initDb(baseDate = getNow()) {
  state = null;
  if (typeof globalThis !== "undefined") {
    globalThis.__SMART_SCHEDULING_DB_STATE__ = null;
  }
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(DB_STORAGE_KEY);
  }
  const currentMonday = mondayOf(startOfDay(baseDate));
  const employees = JSON.parse(JSON.stringify(defaultEmployees));
  const users = JSON.parse(JSON.stringify(initialUsers));
  const shiftConfig = defaultShiftConfig;
  const availabilities = buildInitialAvailabilities(baseDate);
  const schedules = generateInitialScheduleDict(employees, toISO(currentMonday), availabilities);
  const attendance = buildInitialAttendance(employees, baseDate);

  state = {
    seedVersion: SEED_VERSION,
    dataVersion: DATA_VERSION,
    seedWeekMonday: toISO(currentMonday),
    users,
    employees,
    shiftConfig,
    schedules,
    isScheduleConfirmed: false, // Ban đầu chưa xác nhận để Manager có thể chạy OR-Tools và bấm Xác nhận lịch
    weeklySchedules: {
      [toISO(currentMonday)]: {
        status: "published",
        schedules,
        publishedAt: new Date().toISOString(),
      },
    },
    attendance,
    payrollLocks: ["2026-01", "2026-02"],
    payrollSnapshots: {},
    leaveRequests: buildInitialLeaveRequests(baseDate),
    shiftExchanges: buildInitialExchangeRequests(baseDate),
    openShifts: buildInitialOpenShifts(baseDate),
    availabilities: buildInitialAvailabilities(baseDate),
    notifications: buildInitialNotifications(users),
  };
  saveDb();
  notifyListeners();
  return state;
}

export function resetDbCache() {
  state = null;
  if (typeof globalThis !== "undefined") {
    globalThis.__SMART_SCHEDULING_DB_STATE__ = null;
  }
}

export function loadDb() {
  if (typeof globalThis !== "undefined" && globalThis.__SMART_SCHEDULING_DB_STATE__) {
    state = globalThis.__SMART_SCHEDULING_DB_STATE__;
    return state;
  }
  if (state) return state;

  let needsSave = false;
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(DB_STORAGE_KEY) : null;
    if (raw) {
      state = JSON.parse(raw);
    }
  } catch (err) {
    console.warn("Không đọc được localStorage db, khởi tạo mới:", err);
  }

  // Khởi tạo dữ liệu gốc nếu chưa có
  if (!state) {
    state = initDb(getNow());
    needsSave = true;
  }



  // VIỆC 3: Kiểm tra SEED_VERSION và độ lệch tuần để tự động nạp lại dữ liệu mẫu
  const now = getNow();
  const currentMondayIso = toISO(mondayOf(startOfDay(now)));
  if (
    state.seedVersion !== SEED_VERSION ||
    (state.seedWeekMonday && state.seedWeekMonday !== currentMondayIso)
  ) {
    const existingEmployees = state.employees;
    const existingUsers = state.users;
    state = initDb(now);
    if (existingEmployees && Array.isArray(existingEmployees) && existingEmployees.length > 0) {
      state.employees = existingEmployees;
    }
    if (existingUsers && Array.isArray(existingUsers) && existingUsers.length > 0) {
      state.users = existingUsers;
    }
    needsSave = true;
  }

  // === MIGRATION CHO GIAI ĐOẠN 1A (MỘT NGUỒN DỮ LIỆU) ===
  // 0. Staff Availabilities (US08 / US09)
  if (!state.availabilities || !Array.isArray(state.availabilities)) {
    state.availabilities = buildInitialAvailabilities(getNow());
    needsSave = true;
  }

  // 1. Leave Requests
  if (!state.leaveRequests || !Array.isArray(state.leaveRequests)) {
    let migratedLeave = null;
    try {
      const rawLeave = typeof localStorage !== "undefined" ? localStorage.getItem("SMART_SCHEDULING_LEAVE_DATA_V1") : null;
      if (rawLeave) migratedLeave = JSON.parse(rawLeave);
    } catch {
      /* ignore */
    }
    state.leaveRequests = (migratedLeave && migratedLeave.length > 0) ? migratedLeave : initialLeaveRequests;
    needsSave = true;
  }

  // 2. Shift Exchanges
  if (!state.shiftExchanges || !Array.isArray(state.shiftExchanges)) {
    let migratedExchanges = null;
    try {
      const rawExchanges = typeof localStorage !== "undefined" ? localStorage.getItem("SMART_SCHEDULING_SHIFT_EXCHANGE_DATA") : null;
      if (rawExchanges) migratedExchanges = JSON.parse(rawExchanges);
    } catch {
      /* ignore */
    }
    state.shiftExchanges = (migratedExchanges && migratedExchanges.length > 0) ? migratedExchanges : initialExchangeRequests;
    needsSave = true;
  }

  // 3. Open Shifts
  if (!state.openShifts || !Array.isArray(state.openShifts)) {
    let migratedOpenShifts = null;
    try {
      const rawOpenShifts = typeof localStorage !== "undefined" ? localStorage.getItem("SMART_SCHEDULING_OPEN_SHIFTS_V2") : null;
      if (rawOpenShifts) migratedOpenShifts = JSON.parse(rawOpenShifts);
    } catch {
      /* ignore */
    }
    state.openShifts = (migratedOpenShifts && migratedOpenShifts.length > 0) ? migratedOpenShifts : buildInitialOpenShifts();
    needsSave = true;
  }

  // 4. Shift Templates
  if (!state.shiftConfig) {
    state.shiftConfig = { ...defaultShiftConfig };
    needsSave = true;
  }
  if (!state.shiftConfig.templates || !Array.isArray(state.shiftConfig.templates)) {
    let migratedTemplates = null;
    try {
      const rawTemplates = typeof localStorage !== "undefined" ? localStorage.getItem("smart_scheduling_shift_templates") : null;
      if (rawTemplates) migratedTemplates = JSON.parse(rawTemplates);
    } catch {
      /* ignore */
    }
    state.shiftConfig.templates = (migratedTemplates && migratedTemplates.length > 0) ? migratedTemplates : initialShiftTemplates;
    needsSave = true;
  }

  if (!state.payrollSnapshots || typeof state.payrollSnapshots !== "object") {
    state.payrollSnapshots = {};
    needsSave = true;
  }

  // Chạy di chuyển dữ liệu (Migration) đảm bảo cấu trúc users tách biệt khỏi employees
  const migrationChanged = runDataMigration(state);
  if (migrationChanged) {
    needsSave = true;
  }

  if (typeof globalThis !== "undefined") {
    globalThis.__SMART_SCHEDULING_DB_STATE__ = state;
  }

  if (needsSave) {
    saveDb();
  }

  return state;
}

/**
 * Di chuyển dữ liệu tự động khi nâng cấp DATA_VERSION
 * Đảm bảo:
 * 1. Khởi tạo danh sách users chuẩn và bảo toàn tài khoản Manager
 * 2. Tách Manager ra khỏi employees (Manager không có bản ghi trong employees)
 * 3. Đồng bộ userId, email và nâng cấp mật khẩu tối thiểu 8 ký tự
 */
export function runDataMigration(st) {
  if (!st) return false;
  let changed = false;

  if (!st.users || !Array.isArray(st.users) || st.users.length === 0) {
    st.users = JSON.parse(JSON.stringify(initialUsers));
    changed = true;
  }

  // Đảm bảo luôn có tài khoản Quản lý duy nhất trong users
  const mgrIdx = st.users.findIndex(
    (u) => u.email === "quanly@smartscheduling.vn" || u.role === "manager"
  );
  if (mgrIdx === -1) {
    st.users.unshift({
      id: "USR-MGR-001",
      email: "quanly@smartscheduling.vn",
      password: "12345678", // CHỈ CHO MOCK, backend thật lưu password_hash
      role: "manager",
      status: "active",
    });
    changed = true;
  } else {
    if (st.users[mgrIdx].password === "123456") {
      st.users[mgrIdx].password = "12345678";
      changed = true;
    }
  }

  // TÁCH RỜI HOÀN TOÀN: Xóa Manager khỏi employees (Yêu cầu 2)
  const prevCount = (st.employees || []).length;
  st.employees = (st.employees || []).filter(
    (e) => e.id !== "QL001" && e.role !== "manager" && e.role !== "Quản lý" && e.roleTag !== "Manager"
  );
  if (st.employees.length !== prevCount) {
    changed = true;
  }

  // Đồng bộ users cho các employees
  st.employees.forEach((emp) => {
    const empEmail = (emp.email || emp.account?.email || `${emp.id.toLowerCase()}@smartscheduling.vn`).trim().toLowerCase();
    let user = st.users.find((u) => u.id === emp.userId || u.email.toLowerCase() === empEmail);
    if (!user) {
      user = {
        id: emp.userId || `USR-${emp.id}`,
        email: empEmail,
        password: emp.account?.password && emp.account.password.length >= 8 ? emp.account.password : "12345678",
        role: "staff",
        status: emp.status === "Nghỉ việc" ? "inactive" : "active",
      };
      st.users.push(user);
      changed = true;
    } else {
      if (user.password === "123456") {
        user.password = "12345678";
        changed = true;
      }
      if (emp.status === "Nghỉ việc" && user.status !== "inactive") {
        user.status = "inactive";
        changed = true;
      }
    }
    emp.userId = user.id;
    emp.email = user.email;
  });

  // 4. Đồng bộ collection notifications
  if (!st.notifications || !Array.isArray(st.notifications)) {
    st.notifications = buildInitialNotifications(st.users);
    changed = true;
  }

  // 5. Chuẩn hóa collection availabilities theo mô hình dữ liệu mới (id, type, createdByUserId, version, logs)
  if (Array.isArray(st.availabilities)) {
    st.availabilities.forEach((av) => {
      if (!av.type) {
        av.type = "availability";
        changed = true;
      }
      if (!av.version) {
        av.version = 1;
        changed = true;
      }
      if (!av.status) {
        av.status = av.submittedAt ? "submitted" : "draft";
        changed = true;
      }
      if (!av.createdByUserId) {
        const emp = (st.employees || []).find((e) => e.id === av.employeeId);
        av.createdByUserId = emp?.userId || av.employeeId;
        changed = true;
      }
      if (!Array.isArray(av.logs)) {
        av.logs = [
          {
            at: av.submittedAt || av.createdAt || new Date().toISOString(),
            action: "created",
            userId: av.createdByUserId,
            note: "Khởi tạo dữ liệu khả năng làm việc",
          },
        ];
        changed = true;
      }
    });
  }

  // 6. Lưu lịch theo từng tuần (weeklySchedules) với trạng thái draft hoặc published
  if (!st.weeklySchedules || typeof st.weeklySchedules !== "object") {
    st.weeklySchedules = {};
    const curMonIso = st.seedWeekMonday || toISO(mondayOf(startOfDay(getNow())));
    st.weeklySchedules[curMonIso] = {
      status: "published",
      schedules: st.schedules || {},
      publishedAt: new Date().toISOString(),
    };
    changed = true;
  }

  if (st.dataVersion !== DATA_VERSION) {
    st.dataVersion = DATA_VERSION;
    changed = true;
  }

  return changed;
}

export function saveDb() {
  if (!state) return;
  if (typeof globalThis !== "undefined") {
    globalThis.__SMART_SCHEDULING_DB_STATE__ = state;
  }
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(state));
    }
  } catch (err) {
    console.error("Lỗi ghi db vào localStorage:", err);
  }
}

export function getDbSnapshot() {
  return loadDb();
}

// ==========================================
// CÁC HÀM TRUY XUẤT VÀ THAO TÁC NHÂN VIÊN
// ==========================================
export function getEmployees(params = {}) {
  const db = loadDb();
  let list = [...db.employees];

  if (params.search) {
    const q = params.search.toLowerCase().trim();
    list = list.filter((e) => e.name.toLowerCase().includes(q) || e.id.toLowerCase().includes(q));
  }
  if (params.role && params.role !== "all") {
    list = list.filter((e) => e.role === params.role);
  }
  if (params.contract && params.contract !== "all") {
    list = list.filter((e) => e.contract === params.contract);
  }
  if (params.status && params.status !== "all") {
    list = list.filter((e) => e.status === params.status);
  }

  return list;
}

export function getUsers() {
  return loadDb().users || [];
}

export function getUserById(id) {
  return (loadDb().users || []).find((u) => u.id === id) ?? null;
}

export function getEmployeeById(id) {
  const db = loadDb();
  return db.employees.find((e) => e.id === id) ?? null;
}

/**
 * Thống kê số lượng nhân viên theo định nghĩa chuẩn chung của toàn hệ thống (Việc 1):
 * - total: Tổng nhân viên thuộc đơn vị = tất cả trừ "Nghỉ việc" (active + onLeave)
 * - active: Đang làm việc (status === "Đang làm việc" hoặc "active")
 * - onLeave: Nghỉ phép (status === "Nghỉ phép" hoặc "on_leave")
 * - resigned: Nghỉ việc (status === "Nghỉ việc" hoặc "resigned")
 */
export function getEmployeeCounts(list = null) {
  const db = list ? null : loadDb();
  const employees = list || db?.employees || defaultEmployees;
  const active = employees.filter((e) => e.status === "Đang làm việc" || e.status === "active").length;
  const onLeave = employees.filter((e) => e.status === "Nghỉ phép" || e.status === "on_leave").length;
  const resigned = employees.filter((e) => e.status === "Nghỉ việc" || e.status === "resigned").length;
  const total = active + onLeave;
  return { total, active, onLeave, resigned };
}

export function addEmployee(data) {
  const db = loadDb();
  const nextNumber = db.employees.length + 1;
  const id = data.id || `NV${String(nextNumber).padStart(3, "0")}`;

  const cleanEmail = String(data.email || data.account?.email || `${id.toLowerCase()}@smartscheduling.vn`).trim().toLowerCase();
  const cleanPassword = String(data.password || data.account?.password || "12345678").trim();
  const userId = data.userId || `USR-${id}`;

  if (!db.users) db.users = [];
  let user = db.users.find((u) => u.email.toLowerCase() === cleanEmail);
  if (!user) {
    user = {
      id: userId,
      email: cleanEmail,
      password: cleanPassword, // CHỈ CHO MOCK, backend thật lưu password_hash
      role: "staff",
      status: data.status === "Nghỉ việc" ? "inactive" : "active",
    };
    db.users.push(user);
  }

  const role = data.role || "Phục vụ";
  const roleTag = data.roleTag || roleToTag(role);
  const hourlyWage = Number(data.hourlyWage) || 28000;
  const contract = data.contract || "Bán thời gian";
  const status = data.status || "Đang làm việc";

  const newEmp = {
    id,
    userId: user.id,
    name: data.name,
    phone: data.phone || "",
    birthDate: data.birthDate || "",
    role,
    roleTag,
    contract,
    hourlyWage,
    status,
    email: cleanEmail,
    avatar: data.avatar || "",
  };

  db.employees.push(newEmp);
  saveDb();
  notifyListeners();
  return newEmp;
}

export function updateEmployee(id, data) {
  const db = loadDb();
  const idx = db.employees.findIndex((e) => e.id === id);
  if (idx === -1) throw new Error(`Không tìm thấy nhân viên với mã ${id}`);

  const curr = db.employees[idx];
  const role = data.role !== undefined ? data.role : curr.role;
  const roleTag = data.roleTag !== undefined ? data.roleTag : roleToTag(role);
  const hourlyWage = data.hourlyWage !== undefined ? Number(data.hourlyWage) : curr.hourlyWage;

  // Cập nhật tài khoản users tương ứng
  const userIdx = (db.users || []).findIndex(
    (u) => u.id === curr.userId || u.email.toLowerCase() === (curr.email || "").toLowerCase()
  );

  let updatedEmail = curr.email;
  if (data.email) {
    updatedEmail = String(data.email).trim().toLowerCase();
    if (userIdx !== -1) {
      db.users[userIdx].email = updatedEmail;
    }
  }

  if (data.password && String(data.password).trim().length >= 8) {
    if (userIdx !== -1) {
      db.users[userIdx].password = String(data.password).trim();
    }
  }

  const newStatus = data.status !== undefined ? data.status : curr.status;
  if (userIdx !== -1 && data.status !== undefined) {
    db.users[userIdx].status = newStatus === "Nghỉ việc" ? "inactive" : "active";
  }

  db.employees[idx] = {
    ...curr,
    ...data,
    email: updatedEmail,
    role,
    roleTag,
    hourlyWage,
    status: newStatus,
  };

  saveDb();
  notifyListeners();
  return db.employees[idx];
}

// Proxy array backward-compatible để các file cũ gọi `employeeRoster` hay `mockEmployees`
// luôn đọc dữ liệu LIVE từ db.employees (chỉ nhân sự trực ca, loại trừ Quản lý)
export const liveEmployeeRoster = new Proxy([], {
  get(target, prop) {
    const list = (loadDb().employees || []).filter(
      (e) => e.status !== "Nghỉ việc" && e.role !== "manager" && e.role !== "Quản lý" && e.roleTag !== "Manager"
    );
    if (prop === "length") return list.length;
    if (prop === Symbol.iterator) return list[Symbol.iterator].bind(list);
    if (typeof list[prop] === "function") return list[prop].bind(list);
    return list[prop];
  },
});

// ==========================================
// CẤU HÌNH CA & RÀNG BUỘC
// ==========================================
export function getShiftConfig() {
  return loadDb().shiftConfig;
}

export function saveShiftConfig(cfg) {
  const db = loadDb();
  db.shiftConfig = { ...db.shiftConfig, ...cfg };
  saveDb();
  notifyListeners();
  return db.shiftConfig;
}

export function getLiveSettings() {
  const db = loadDb();
  const cfg = db.shiftConfig ?? {};
  const gen = cfg.generalSettings ?? {};
  const graceMin = gen.gracePeriodMin !== undefined ? Number(gen.gracePeriodMin) : 5;
  const holidays = Array.isArray(gen.holidays) && gen.holidays.length > 0
    ? gen.holidays
    : [
        { date: "2026-01-01", multiplier: 1.5 },
        { date: "2026-04-30", multiplier: 1.5 },
        { date: "2026-05-01", multiplier: 1.5 },
        { date: "2026-09-02", multiplier: 1.5 },
      ];
  const holidayMap = new Map(holidays.map((h) => [h.date, Number(h.multiplier) || 1.5]));

  const shiftMultipliers = new Map(
    (cfg.shifts || []).map((s) => [s.name, Number(s.multiplier) || (s.name === "Tối" ? 1.2 : 1.0)])
  );

  return { graceMin, holidayMap, shiftMultipliers };
}

// ==========================================
// KHÓA KỲ LƯƠNG (PAYROLL LOCKS)
// ==========================================
export function getPayrollLocks() {
  return loadDb().payrollLocks || [];
}

export function getPayrollSnapshots() {
  return loadDb().payrollSnapshots || {};
}

export function isPeriodLocked(isoDate) {
  if (!isoDate) return false;
  const locks = getPayrollLocks();
  const monthKey = isoDate.slice(0, 7); // "YYYY-MM"
  if (locks.includes(monthKey) || locks.includes(isoDate)) return true;
  for (const lock of locks) {
    if (lock.includes("_")) {
      const [from, to] = lock.split("_");
      if (isoDate >= from && isoDate <= to) return true;
    }
  }
  return false;
}

export function hasShiftStarted(isoDate, startTimeStr) {
  if (!isoDate) return false;
  const [y, m, d] = isoDate.split("-").map(Number);
  let h = 0;
  let min = 0;
  if (startTimeStr && String(startTimeStr).includes(":")) {
    [h, min] = String(startTimeStr).split(":").map(Number);
  }
  const shiftStart = new Date(y, m - 1, d, h || 0, min || 0, 0, 0);
  return getNow() >= shiftStart;
}

/**
 * Trích xuất khoảng ngày [start, end] chuẩn từ mã kỳ lương (periodKey)
 */
export function getPeriodRange(periodKey) {
  if (!periodKey) return null;
  if (/^\d{4}-\d{2}$/.test(periodKey)) {
    const [y, m] = periodKey.split("-").map(Number);
    const lastDay = new Date(y, m, 0).getDate();
    return {
      start: `${periodKey}-01`,
      end: `${periodKey}-${String(lastDay).padStart(2, "0")}`,
    };
  }
  if (periodKey.includes("_")) {
    const [from, to] = periodKey.split("_");
    return { start: from, end: to };
  }
  return null;
}

export function lockPayrollPeriod(periodKey) {
  if (!periodKey) throw new Error("Vui lòng cung cấp mã kỳ lương cần chốt.");
  const db = loadDb();
  if (!db.payrollLocks) db.payrollLocks = [];
  if (!db.payrollSnapshots) db.payrollSnapshots = {};

  if (db.payrollLocks.includes(periodKey) || db.payrollSnapshots[periodKey]) {
    throw new Error(`Kỳ lương "${periodKey}" đã được chốt sổ trước đó, không thể chốt lại.`);
  }

  // 1. Xác định khoảng ngày của kỳ cần chốt
  const candidateRange = getPeriodRange(periodKey);
  let startIso = candidateRange?.start;
  let endIso = candidateRange?.end;

  let shifts;
  if (candidateRange) {
    shifts = listShifts({ period: "range", from: candidateRange.start, to: candidateRange.end });
  } else {
    shifts = getCalculatedShifts();
    const isos = shifts.map((s) => s.iso).filter(Boolean).sort();
    startIso = isos[0];
    endIso = isos[isos.length - 1];
  }

  // 2. Chặn chốt kỳ lương khi kỳ chưa kết thúc (ngày hiện tại chưa qua ngày cuối kỳ)
  const todayIso = toISO(startOfDay(getNow()));
  if (endIso && todayIso <= endIso) {
    throw new Error("Kỳ lương chưa kết thúc (ngày hiện tại chưa qua ngày cuối kỳ), không thể chốt sổ.");
  }

  // 3. Chặn chốt kỳ lương chồng lấn ngày với bất kỳ kỳ nào đã chốt trước đó
  if (startIso && endIso) {
    for (const lockedKey of db.payrollLocks) {
      if (lockedKey === periodKey) continue;
      const lockedRange = getPeriodRange(lockedKey);
      if (lockedRange) {
        if (startIso <= lockedRange.end && endIso >= lockedRange.start) {
          throw new Error(
            `Kỳ lương "${periodKey}" bị chồng lấn ngày với kỳ đã chốt trước đó "${lockedKey}" (từ ${toVN(lockedRange.start)} đến ${toVN(lockedRange.end)}), không thể chốt sổ.`
          );
        }
      }
    }
  }

  // Tính snapshot bằng cách gọi hàm tính toán nội bộ (bypass snapshot)
  const rows = computePayroll(shifts, null, true);
  const lockedAt = getNow().toISOString();

  const snapshotRows = rows.map((r) => ({
    employeeId: r.employeeId,
    name: r.name,
    roleTag: r.roleTag,
    contract: r.contract,
    hourlyWage: r.hourlyWage,
    shiftCount: r.shiftCount,
    actualHours: r.actualHours,
    nightHours: r.nightHours,
    holidayHours: r.holidayHours,
    nightHolidayHours: r.nightHolidayHours,
    basePay: r.basePay,
    surcharge: r.surcharge,
    openShiftBonus: r.openShiftBonus,
    openShiftCount: r.openShiftCount,
    total: r.total,
    lockedAt,
  }));

  db.payrollSnapshots[periodKey] = {
    periodKey,
    lockedAt,
    rows: JSON.parse(JSON.stringify(snapshotRows)),
  };

  db.payrollLocks.push(periodKey);
  saveDb();
  notifyListeners();
  return db.payrollSnapshots[periodKey];
}

export function unlockPayrollPeriod(periodKey) {
  if (!periodKey) return false;
  const db = loadDb();
  if (db.payrollLocks) {
    db.payrollLocks = db.payrollLocks.filter((k) => k !== periodKey);
  }
  if (db.payrollSnapshots && db.payrollSnapshots[periodKey]) {
    delete db.payrollSnapshots[periodKey];
  }
  saveDb();
  notifyListeners();
  return true;
}

// ==========================================
// TÍNH TOÁN DẪN XUẤT CHẤM CÔNG (ON-THE-FLY) - US25
// ==========================================
function deriveShift(b) {
  const { graceMin, holidayMap, shiftMultipliers } = getLiveSettings();
  const inMin = b.checkInMin;
  const outMin = b.checkOutMin;
  const onLeave = b.onLeave || false;

  // Tính mốc thời gian bắt đầu và kết thúc của ca làm việc
  const now = getNow();
  const [y, m, d] = b.iso.split("-").map(Number);
  const shiftStart = new Date(y, m - 1, d, Math.floor(b.sMin / 60), b.sMin % 60, 0, 0);
  const shiftEnd = new Date(y, m - 1, d, Math.floor(b.eMin / 60), b.eMin % 60, 0, 0);

  const isUpcoming = !onLeave && now < shiftStart;
  const isInProgress = !onLeave && shiftStart <= now && now < shiftEnd;
  const isPast = now >= shiftEnd;

  // VIỆC 1: Chỉ ca ĐÃ KẾT THÚC mà không có check-in mới tính là Absent
  // Ca chưa diễn ra (Upcoming) hoặc đang diễn ra (In-Progress) tuyệt đối KHÔNG tính vắng
  const absent = !onLeave && isPast && inMin == null;
  const missing = !onLeave && isPast && !absent && outMin == null;

  const lateMin = absent || onLeave || isUpcoming ? 0 : Math.max(0, (inMin ?? b.sMin) - b.sMin);
  const earlyMin = absent || missing || onLeave || isUpcoming || isInProgress ? 0 : Math.max(0, b.eMin - (outMin ?? b.eMin));
  const isLate = !absent && !onLeave && !isUpcoming && lateMin > graceMin;
  const isEarly = !absent && !missing && !onLeave && !isUpcoming && !isInProgress && earlyMin > graceMin;

  let status;
  if (onLeave) {
    status = "On-Leave";
  } else if (isUpcoming) {
    status = "Upcoming";
  } else if (isInProgress) {
    status = "In-Progress";
  } else if (absent) {
    status = "Absent";
  } else if (missing) {
    status = "Missing-Checkout";
  } else if (isLate) {
    status = "Late";
  } else if (isEarly) {
    status = "Early-Departure";
  } else {
    status = "On-Time";
  }

  // Giờ làm thực tế: Ca chưa diễn ra (Upcoming), ca vắng (Absent), nghỉ phép (On-Leave) có actualMin = 0
  const actualMin = absent || missing || onLeave || isUpcoming
    ? 0
    : outMin != null && inMin != null
    ? Math.max(0, outMin - inMin)
    : 0;

  const night = b.def?.night ?? false;
  const isHoliday = holidayMap.has(b.iso);
  const holidayCoefficient = isHoliday ? (holidayMap.get(b.iso) ?? 1.5) : 1.0;
  const shiftMultiplier = shiftMultipliers.get(b.shiftName) ?? (night ? 1.2 : 1.0);
  const coefficient = isHoliday ? Math.max(holidayCoefficient, shiftMultiplier) : shiftMultiplier;
  const locked = isPeriodLocked(b.iso);

  let actualText;
  if (onLeave) {
    actualText = "Nghỉ phép";
  } else if (status === "Upcoming") {
    actualText = "Chưa diễn ra";
  } else if (status === "In-Progress") {
    actualText = inMin != null ? `${fmtMin(inMin)} - Đang làm` : "Chờ check-in";
  } else if (absent) {
    actualText = "Vắng mặt";
  } else if (missing) {
    actualText = `${fmtMin(inMin)} - Quên check-out`;
  } else {
    actualText = `${fmtMin(inMin)} - ${fmtMin(outMin)}`;
  }

  return {
    id: b.id,
    employeeId: b.employeeId,
    iso: b.iso,
    shiftName: b.shiftName,
    scheduledMin: b.eMin - b.sMin,
    actualMin,
    scheduledText: `${b.def?.start || "06:00"} - ${b.def?.end || "12:00"}`,
    actualText,
    checkInMin: inMin,
    checkOutMin: outMin,
    lateMin,
    earlyMin,
    absent,
    missing,
    isLate,
    isEarly,
    isUpcoming,
    isInProgress,
    isCompleted: isPast,
    status,
    adjusted: !!b.adjusted,
    locked,
    isNight: night,
    isHoliday,
    coefficient,
    openShiftBonus: b.openShiftBonus,
    openShiftId: b.openShiftId,
  };
}

export function getCalculatedShifts() {
  const db = loadDb();
  return db.attendance.map(deriveShift);
}

export function getShiftById(id) {
  return getCalculatedShifts().find((s) => s.id === id) ?? null;
}

export function getShiftHistory(id) {
  const db = loadDb();
  const raw = db.attendance.find((s) => s.id === id);
  return raw ? [...(raw.adjustmentHistory || [])].reverse() : [];
}

const stamp = () => {
  const d = new Date();
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const span = (a, b) => `${a == null ? "—" : fmtMin(a)} - ${b == null ? "—" : fmtMin(b)}`;

// US26: Điều chỉnh chấm công (lưu thẳng vào DB, kiểm tra kỳ lương đã chốt)
export function adjustAttendance(id, { checkIn, checkOut, reason, modifier } = {}, isoFallback) {
  const db = loadDb();
  const record = db.attendance.find((s) => s.id === id);
  const targetIso = record ? record.iso : isoFallback;

  if (targetIso && isPeriodLocked(targetIso)) {
    throw new Error("Bản ghi thuộc kỳ lương đã chốt, không thể điều chỉnh.");
  }
  if (!record) throw new Error("Không tìm thấy bản ghi chấm công.");

  const effectiveIn = checkIn != null && checkIn !== "" ? checkIn : (record.checkInMin != null ? fmtMin(record.checkInMin) : "");
  const effectiveOut = checkOut != null && checkOut !== "" ? checkOut : (record.checkOutMin != null ? fmtMin(record.checkOutMin) : "");

  if (!effectiveIn || !effectiveOut) throw new Error("Vui lòng nhập đủ giờ check-in và check-out.");
  if (!reason || !reason.trim()) throw new Error("Vui lòng nhập lý do điều chỉnh.");

  const inMin = toMin(effectiveIn);
  const outMin = toMin(effectiveOut);
  if (outMin <= inMin) throw new Error("Giờ check-out phải sau giờ check-in.");

  const prevIn = record.checkInMin;
  const prevOut = record.checkOutMin;

  record.checkInMin = inMin;
  record.checkOutMin = outMin;
  record.adjusted = true;

  if (!record.adjustmentHistory) record.adjustmentHistory = [];
  record.adjustmentHistory.push({
    at: stamp(),
    by: modifier || "Quản lý",
    reason: reason.trim(),
    before: span(prevIn, prevOut),
    after: span(inMin, outMin),
  });

  saveDb();
  notifyListeners();
  return deriveShift(record);
}

// ==========================================
// TÍNH TOÁN KỲ XEM
// ==========================================
export function resolvePeriod({ period = "week", from = "", to = "" }) {
  const today = startOfDay(getNow());
  if (period === "today") {
    const d = toISO(today);
    return { from: d, to: d, label: `Hôm nay (${toVN(d)})` };
  }
  if (period === "month") {
    const a = new Date(today.getFullYear(), today.getMonth(), 1);
    const b = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return { from: toISO(a), to: toISO(b), label: `Tháng ${pad(a.getMonth() + 1)}/${a.getFullYear()}` };
  }
  if (period === "range") {
    if (!from || !to) return { from: "", to: "", label: "Chưa chọn khoảng ngày" };
    return { from, to, label: from === to ? `Ngày ${toVN(from)}` : `Từ ${toVN(from)} đến ${toVN(to)}` };
  }
  const a = from ? new Date(from) : mondayOf(today);
  const b = to ? new Date(to) : addDays(a, 6);
  return { from: toISO(a), to: toISO(b), label: `Tuần ${toVN(toISO(a))} – ${toVN(toISO(b))}` };
}

// Lọc ca tính toán theo kỳ và các tiêu chí
export function listShifts({ period = "week", from = "", to = "", employeeId = "all", roleTag = "all", shiftName = "all" }) {
  const range = resolvePeriod({ period, from, to });
  if (!range.from || !range.to) return [];

  const db = loadDb();
  const roleOf = Object.fromEntries(db.employees.map((e) => [e.id, e.roleTag]));

  return getCalculatedShifts().filter(
    (s) =>
      s.iso >= range.from &&
      s.iso <= range.to &&
      (employeeId === "all" || s.employeeId === employeeId) &&
      (roleTag === "all" || roleOf[s.employeeId] === roleTag) &&
      (shiftName === "all" || s.shiftName === shiftName)
  );
}

// ==========================================
// BẢNG TỔNG HỢP GIỜ LÀM (WORK HOURS)
// ==========================================
export function buildWorkHoursSummary({ period = "week", from = "", to = "", employeeId = "all", roleTag = "all" }) {
  const range = resolvePeriod({ period, from, to });
  const db = loadDb();
  const allShifts = getCalculatedShifts();

  const rows = db.employees
    .filter((e) => e.status !== "Nghỉ việc" && (employeeId === "all" || e.id === employeeId) && (roleTag === "all" || e.roleTag === roleTag))
    .map((e) => {
      const list = allShifts.filter((s) => s.employeeId === e.id && s.iso >= range.from && s.iso <= range.to);
      const sum = (fn) => list.reduce((acc, s) => acc + fn(s), 0);
      return {
        employeeId: e.id,
        shiftCount: list.length,
        scheduledHours: hoursOf(sum((s) => s.scheduledMin)),
        actualHours: hoursOf(sum((s) => s.actualMin)),
        nightHours: hoursOf(sum((s) => (s.isNight ? s.actualMin : 0))),
        holidayHours: hoursOf(sum((s) => (s.isHoliday ? s.actualMin : 0))),
      };
    });

  return { periodLabel: range.label, rows };
}

export function buildWorkHoursDetail(employeeId, { period = "week", from = "", to = "" }) {
  const range = resolvePeriod({ period, from, to });
  return getCalculatedShifts()
    .filter((s) => s.employeeId === employeeId && s.iso >= range.from && s.iso <= range.to)
    .map((s) => ({
      date: toVN(s.iso),
      shiftName: s.shiftName,
      scheduled: s.scheduledText,
      actual: s.actualText,
      absent: s.absent,
      missing: s.missing,
      status: s.status,
      isNight: s.isNight,
      isHoliday: s.isHoliday,
      coefficient: s.coefficient,
    }));
}

// ==========================================
// ĐỐI SOÁT CHẤM CÔNG (ATTENDANCE RECONCILIATION)
// ==========================================
export const STATUSES = [
  "On-Time",
  "Late",
  "Early-Departure",
  "Absent",
  "Missing-Checkout",
  "On-Leave",
  "In-Progress",
  "Upcoming",
];

export function buildAttendance({ period = "week", from = "", to = "", employeeId = "all", roleTag = "all", status = "all" } = {}) {
  const range = resolvePeriod({ period, from, to });
  const base = listShifts({ period, from, to, employeeId, roleTag });
  const db = loadDb();
  const nameOf = Object.fromEntries(db.employees.map((e) => [e.id, e.name]));

  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  base.forEach((s) => {
    if (counts[s.status] !== undefined) counts[s.status] += 1;
  });
  counts.total = base.length;
  // Số ca đã kết thúc: làm mẫu số cho tỷ lệ Vắng, Trễ, Đúng giờ (Requirement 2)
  counts.completedTotal = base.filter((s) => s.isCompleted).length;

  const rows = base
    .filter((s) => status === "all" || s.status === status)
    .sort((a, b) => b.iso.localeCompare(a.iso) || a.employeeId.localeCompare(b.employeeId))
    .map((s) => ({
      id: s.id,
      iso: s.iso,
      scheduledMin: s.scheduledMin,
      actualMin: s.actualMin,
      employeeId: s.employeeId,
      employeeName: nameOf[s.employeeId] ?? s.employeeId,
      date: toVN(s.iso),
      shiftName: s.shiftName,
      scheduled: s.scheduledText,
      checkIn: s.checkInMin == null ? "" : fmtMin(s.checkInMin),
      checkOut: s.checkOutMin == null ? "" : fmtMin(s.checkOutMin),
      lateMin: s.lateMin,
      earlyMin: s.earlyMin,
      status: s.status,
      adjusted: s.adjusted,
      locked: s.locked,
      isNight: s.isNight,
      isHoliday: s.isHoliday,
      coefficient: s.coefficient,
    }));

  return { periodLabel: range.label, from: range.from, to: range.to, counts, rows };
}

// ==========================================
// BẢNG LƯƠNG & TÍNH LƯƠNG (PAYROLL)
// ==========================================
// K6: Đọc thưởng Open Shift thật từ bản ghi chấm công hoặc từ kho db.openShifts (bỏ hàm băm ngẫu nhiên)
export function openShiftBonusOf(s) {
  if (s.absent || s.missing || s.onLeave || s.status === "Upcoming" || s.status === "In-Progress") return 0;
  if (s.openShiftBonus != null) return Number(s.openShiftBonus) || 0;

  const db = loadDb();
  const openShifts = db.openShifts || [];

  const matched = openShifts.find((os) => {
    if (os.cancelled) return false;
    if (os.date !== s.iso) return false;
    const matchShift =
      (os.shiftName && (os.shiftName === s.shiftName || s.shiftName.includes(os.shiftName))) ||
      (os.shiftCode && s.id && s.id.toLowerCase().includes(os.shiftCode.toLowerCase()));
    if (!matchShift) return false;
    return Array.isArray(os.claims) && os.claims.some((claim) => claim.employeeId === s.employeeId);
  });

  if (matched && matched.bonus) {
    return Number(matched.bonus) || 0;
  }
  return 0;
}

function shiftPay(s, wage) {
  const hours = (s.actualMin || 0) / 60;
  const coeff = s.coefficient !== undefined ? s.coefficient : (s.isNight ? 1.2 : 1.0);
  const base = Math.round(hours * wage);
  const amount = Math.round(hours * wage * coeff);
  return { base, amount, surcharge: amount - base, bonus: openShiftBonusOf(s) };
}

export function computePayroll(shifts = getCalculatedShifts(), periodKey = null, bypassSnapshot = false) {
  const db = loadDb();

  // US27: Nếu kỳ đã chốt sổ, trả về snapshot bất biến, KHÔNG tính lại, KHÔNG đọc hourlyWage hiện tại
  if (!bypassSnapshot && db.payrollSnapshots) {
    if (periodKey && db.payrollSnapshots[periodKey]) {
      const snap = db.payrollSnapshots[periodKey];
      return JSON.parse(JSON.stringify(Array.isArray(snap) ? snap : snap.rows || []));
    }

    const validShifts = (shifts || []).filter((s) => s.iso);
    if (validShifts.length > 0) {
      const monthKeys = [...new Set(validShifts.map((s) => s.iso.slice(0, 7)))];
      if (monthKeys.length === 1 && db.payrollSnapshots[monthKeys[0]]) {
        const snap = db.payrollSnapshots[monthKeys[0]];
        return JSON.parse(JSON.stringify(Array.isArray(snap) ? snap : snap.rows || []));
      }
      const isos = validShifts.map((s) => s.iso).sort();
      const rangeKey = `${isos[0]}_${isos[isos.length - 1]}`;
      if (db.payrollSnapshots[rangeKey]) {
        const snap = db.payrollSnapshots[rangeKey];
        return JSON.parse(JSON.stringify(Array.isArray(snap) ? snap : snap.rows || []));
      }
    }
  }

  // Bảng lương chỉ tính ca đã kết thúc (US27), loại bỏ nhân viên Nghỉ việc
  const completedShifts = (shifts || []).filter((s) => s.isCompleted);
  return db.employees
    .filter((e) => e.status !== "Nghỉ việc")
    .map((e) => {
      const list = completedShifts.filter((s) => s.employeeId === e.id);
      const wage = e.hourlyWage || 28000;
      let basePay = 0;
      let surcharge = 0;
      let openShiftBonus = 0;
      let openShiftCount = 0;

      const totalActualMin = list.reduce((a, s) => a + s.actualMin, 0);
      const nightActualMin = list.reduce((a, s) => a + (s.isNight ? s.actualMin : 0), 0);
      const holidayActualMin = list.reduce((a, s) => a + (s.isHoliday ? s.actualMin : 0), 0);
      const nightHolidayActualMin = list.reduce((a, s) => a + (s.isNight && s.isHoliday ? s.actualMin : 0), 0);

      for (const s of list) {
        const p = shiftPay(s, wage);
        basePay += p.base;
        surcharge += p.surcharge;
        if (p.bonus > 0) {
          openShiftBonus += p.bonus;
          openShiftCount += 1;
        }
      }

      return {
        employeeId: e.id,
        name: e.name,
        roleTag: e.roleTag,
        contract: e.contract,
        hourlyWage: wage,
        shiftCount: list.length,
        actualHours: hoursOf(totalActualMin),
        nightHours: hoursOf(nightActualMin),
        holidayHours: hoursOf(holidayActualMin),
        nightHolidayHours: hoursOf(nightHolidayActualMin),
        basePay,
        surcharge,
        openShiftBonus,
        openShiftCount,
        total: basePay + surcharge + openShiftBonus,
      };
    })
    .filter((r) => r.shiftCount > 0);
}

export function computeTotals(rows) {
  const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const h = (k) => Math.round(sum(k) * 10) / 10;
  return {
    employeeCount: rows.length,
    shiftCount: sum("shiftCount"),
    actualHours: h("actualHours"),
    nightHours: h("nightHours"),
    holidayHours: h("holidayHours"),
    nightHolidayHours: h("nightHolidayHours"),
    basePay: sum("basePay"),
    surcharge: sum("surcharge"),
    openShiftBonus: sum("openShiftBonus"),
    total: sum("total"),
  };
}

export function computeEmployeeDetail(shiftsOrId, employeeIdMaybe) {
  let shifts;
  let employeeId;
  if (typeof shiftsOrId === "string") {
    employeeId = shiftsOrId;
    shifts = getCalculatedShifts();
  } else {
    shifts = shiftsOrId || getCalculatedShifts();
    employeeId = employeeIdMaybe;
  }
  const db = loadDb();
  const emp = db.employees.find((e) => e.id === employeeId);
  if (!emp) return null;
  const wage = emp.hourlyWage || 28000;
  const list = shifts
    .filter((s) => s.employeeId === emp.id && s.status !== "Upcoming" && s.status !== "In-Progress")
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));

  const shiftRows = list.map((s) => {
    const p = shiftPay(s, wage);
    return {
      id: s.id,
      date: toVN(s.iso),
      shiftName: s.shiftName,
      scheduled: s.scheduledText,
      checkIn: s.checkInMin != null ? fmtMin(s.checkInMin) : "—",
      checkOut: s.checkOutMin != null ? fmtMin(s.checkOutMin) : "—",
      isNight: s.isNight,
      isHoliday: s.isHoliday,
      status: s.status,
      adjusted: s.adjusted,
      hours: hoursOf(s.actualMin),
      coefficient: s.coefficient,
      basePay: p.base,
      totalPay: p.amount,
    };
  });

  const bonusRows = list
    .map((s) => ({ s, bonus: openShiftBonusOf(s) }))
    .filter((x) => x.bonus > 0)
    .map(({ s, bonus }) => ({ id: s.id, date: toVN(s.iso), shiftName: s.shiftName, amount: bonus }));

  const row = computePayroll(list).find((r) => r.employeeId === emp.id) ?? null;
  return {
    employee: { id: emp.id, name: emp.name, roleTag: emp.roleTag, contract: emp.contract, hourlyWage: wage },
    summary: row,
    shifts: shiftRows,
    bonuses: bonusRows,
  };
}

export const payrollTotal = (shifts = getCalculatedShifts()) => computePayroll(shifts).reduce((a, r) => a + r.total, 0);

// ==========================================
// DASHBOARD STATS
// ==========================================
const REQUIREMENTS = [
  [0, "Sáng", "Shift_Leader", 1], [0, "Chiều", "Barista", 1], [0, "Tối", "Barista", 1],
  [1, "Sáng", "Cashier", 1], [1, "Chiều", "Barista", 1], [1, "Tối", "Shift_Leader", 1],
  [2, "Sáng", "Cashier", 1], [2, "Chiều", "Cashier", 1], [2, "Tối", "Barista", 1],
  [3, "Sáng", "Shift_Leader", 1], [3, "Chiều", "Cashier", 1], [3, "Tối", "Barista", 1],
  [4, "Sáng", "Barista", 1], [4, "Chiều", "Barista", 1], [4, "Chiều", "Cashier", 1], [4, "Tối", "Cashier", 1],
  [5, "Sáng", "Barista", 1], [5, "Sáng", "Cashier", 1], [5, "Chiều", "Barista", 1], [5, "Tối", "Shift_Leader", 1],
  [6, "Sáng", "Shift_Leader", 1], [6, "Sáng", "Cashier", 1], [6, "Chiều", "Barista", 1], [6, "Tối", "Cashier", 1],
].map(([day, shift, roleTag, count]) => ({ day, shift, roleTag, count }));

const dayIndex = (d) => (d.getDay() + 6) % 7;
const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 1000) / 10);

function assignedCount(day, shift, roleTag) {
  const db = loadDb();
  return db.employees.filter((e) => e.status !== "Nghỉ việc" && e.roleTag === roleTag && WEEKLY_PATTERN[e.id]?.[day] === shift).length;
}

function fillStats(range, roleTag, shiftName) {
  const today = startOfDay(getNow());
  const byShift = Object.fromEntries(SHIFT_NAMES.map((n) => [n, { required: 0, filled: 0 }]));
  if (range.from && range.to) {
    const end = new Date(Math.min(startOfDay(new Date(range.to)).getTime(), today.getTime()));
    for (let d = startOfDay(new Date(range.from)); d <= end; d = addDays(d, 1)) {
      for (const r of REQUIREMENTS) {
        if (r.day !== dayIndex(d)) continue;
        if (roleTag !== "all" && r.roleTag !== roleTag) continue;
        if (shiftName !== "all" && r.shift !== shiftName) continue;
        byShift[r.shift].required += r.count;
        byShift[r.shift].filled += Math.min(r.count, assignedCount(r.day, r.shift, r.roleTag));
      }
    }
  }
  return byShift;
}

// Ca thiếu người trong 14 ngày tới (kể cả hôm nay) - không phụ thuộc kỳ đang lọc
function upcomingUnderstaffed(roleTag, shiftName) {
  const rows = [];
  const today = startOfDay(getNow());
  for (let i = 0; i < 14; i++) {
    const d = addDays(today, i);
    for (const r of REQUIREMENTS) {
      if (r.day !== dayIndex(d)) continue;
      if (roleTag !== "all" && r.roleTag !== roleTag) continue;
      if (shiftName !== "all" && r.shift !== shiftName) continue;
      const assigned = Math.min(r.count, assignedCount(r.day, r.shift, r.roleTag));
      if (assigned < r.count) {
        rows.push({
          id: `${toISO(d)}-${r.shift}-${r.roleTag}`,
          date: toVN(toISO(d)),
          shift: `Ca ${r.shift.toLowerCase()}`,
          roleTag: r.roleTag,
          required: r.count,
          assigned,
          missing: r.count - assigned,
        });
      }
    }
  }
  return rows;
}

// Lịch tuần hiện tại (T2 -> CN) theo lịch cố định, có lọc Role_Tag / ca
function weekSchedule(roleTag, shiftName) {
  const db = loadDb();
  return db.employees
    .filter((e) => e.status !== "Nghỉ việc" && e.role !== "manager" && e.role !== "Quản lý" && e.roleTag !== "Manager" && (roleTag === "all" || e.roleTag === roleTag))
    .map((e) => ({
      employee: e.name,
      shifts: Array.from({ length: 7 }, (_, i) => {
        const s = WEEKLY_PATTERN[e.id]?.[i] ?? null;
        return s && (shiftName === "all" || s === shiftName) ? s : null;
      }),
    }));
}

export function buildDashboard({ period = "week", from = "", to = "", roleTag = "all", shiftName = "all" } = {}) {
  const range = resolvePeriod({ period, from, to });
  const shifts = listShifts({ period, from, to, roleTag, shiftName });
  const total = shifts.length;
  const monday = mondayOf(startOfDay(getNow()));

  // Ca đã kết thúc: làm mẫu số chuẩn cho tỷ lệ Vắng, Trễ, Đúng giờ (Requirement 2)
  const completedShifts = shifts.filter((s) => s.isCompleted);
  const completedTotal = completedShifts.length;

  // Chi phí lương: cùng công thức với Bảng lương
  const payrollCost = payrollTotal(shifts);
  const lateCount = shifts.filter((s) => s.status === "Late").length;
  const absentCount = shifts.filter((s) => s.status === "Absent").length;

  const fill = fillStats(range, roleTag, shiftName);
  const fillRequired = Object.values(fill).reduce((a, v) => a + v.required, 0);
  const fillFilled = Object.values(fill).reduce((a, v) => a + v.filled, 0);

  const db = loadDb();
  // Giờ theo lịch so với giờ thực tế - theo nhân viên
  const hoursPerEmployee = db.employees
    .filter((e) => e.status !== "Nghỉ việc")
    .map((e) => {
      const list = shifts.filter((s) => s.employeeId === e.id);
      return {
        name: e.name,
        scheduled: hoursOf(list.reduce((a, s) => a + s.scheduledMin, 0)),
        actual: hoursOf(list.reduce((a, s) => a + s.actualMin, 0)),
        count: list.length,
      };
    })
    .filter((r) => r.count > 0);

  const sumHours = (k) => Math.round(hoursPerEmployee.reduce((a, r) => a + r[k], 0) * 10) / 10;

  // Chi phí lương theo kỳ: kỳ ngắn (<= 14 ngày) chia theo ngày, kỳ dài chia theo tuần
  const spanDays = range.from && range.to ? Math.round((new Date(range.to) - new Date(range.from)) / 86400000) + 1 : 0;
  const byDay = spanDays <= 14;
  const buckets = new Map();
  [...shifts].sort((a, b) => a.iso.localeCompare(b.iso)).forEach((s) => {
    const d = new Date(s.iso);
    const key = byDay ? s.iso : toISO(mondayOf(d));
    const label = byDay ? toVN(s.iso).slice(0, 5) : `Tuần ${toVN(key).slice(0, 5)}`;
    const cur = buckets.get(key) ?? { label, shifts: [] };
    cur.shifts.push(s);
    buckets.set(key, cur);
  });
  const costPerBucket = [...buckets.values()].map((b) => ({ label: b.label, cost: payrollTotal(b.shifts) }));

  const count = (st) => shifts.filter((s) => s.status === st).length;
  const attendance = [
    { name: "On-Time", value: count("On-Time") },
    { name: "Late", value: count("Late") },
    { name: "Early-Departure", value: count("Early-Departure") },
    { name: "Absent", value: count("Absent") },
    { name: "Missing-Checkout", value: count("Missing-Checkout") },
    { name: "On-Leave", value: count("On-Leave") },
    { name: "In-Progress", value: count("In-Progress") },
    { name: "Upcoming", value: count("Upcoming") },
  ];

  const fillByShift = SHIFT_NAMES.filter((n) => shiftName === "all" || n === shiftName).map((n) => ({
    shift: n,
    rate: pct(fill[n].filled, fill[n].required),
    required: fill[n].required,
    filled: fill[n].filled,
  }));

  const understaffed = upcomingUnderstaffed(roleTag, shiftName);

  const missingCheckoutList = shifts
    .filter((s) => s.status === "Missing-Checkout")
    .map((s) => {
      const emp = db.employees.find((e) => e.id === s.employeeId);
      return {
        id: s.id,
        employeeId: s.employeeId,
        employeeName: emp?.name ?? s.employeeId,
        date: toVN(s.iso),
        shiftName: s.shiftName,
        checkIn: s.checkInMin != null ? fmtMin(s.checkInMin) : "—",
      };
    });

  const empCounts = getEmployeeCounts();
  return {
    periodLabel: range.label,
    weekLabel: `${toVN(toISO(monday))} – ${toVN(toISO(addDays(monday, 6)))}`,
    from: range.from,
    to: range.to,
    empty: total === 0,
    employeeCounts: empCounts,
    totalEmployees: empCounts.total,
    cards: {
      totalShifts: total,
      completedShifts: completedTotal,
      scheduledHours: sumHours("scheduled"),
      actualHours: sumHours("actual"),
      payrollCost,
      lateCount,
      lateRate: pct(lateCount, completedTotal),
      absentCount,
      absentRate: pct(absentCount, completedTotal),
      fillRate: pct(fillFilled, fillRequired),
      fillFilled,
      fillRequired,
    },
    hoursPerEmployee,
    costPerBucket,
    attendance,
    fillByShift,
    schedule: weekSchedule(roleTag, shiftName),
    todo: {
      pendingLeave: 2,
      pendingExchange: 1,
      understaffed: understaffed.length,
      missingCheckout: count("Missing-Checkout"),
      missingCheckoutList,
    },
    understaffed,
    kpis: {
      fillRate: pct(fillFilled, fillRequired),
      requiredSlots: fillRequired,
      filledSlots: fillFilled,
      attendanceRate: pct(completedTotal - count("Absent"), completedTotal),
      lateRate: pct(lateCount, completedTotal),
      absentRate: pct(absentCount, completedTotal),
      scheduledHours: sumHours("scheduled"),
      actualHours: sumHours("actual"),
      totalCost: payrollCost,
    },
    attendanceCounts: {
      total,
      completedTotal,
      onTime: count("On-Time"),
      late: count("Late"),
      early: count("Early-Departure"),
      absent: count("Absent"),
      missingCheckout: count("Missing-Checkout"),
      onLeave: count("On-Leave"),
      inProgress: count("In-Progress"),
      upcoming: count("Upcoming"),
    },
    issues: {
      pendingLeave: 2,
      pendingExchange: 1,
      missingCheckout: count("Missing-Checkout"),
      missingCheckoutList,
    },
  };
}

// ==========================================
// THAO TÁC LỊCH LÀM VIỆC (SCHEDULE)
// ==========================================

export function resolveEmployeeInfo(item, employeesList = []) {
  if (!item) return { id: "", name: "(không rõ)", role: "Chưa phân công", roleTag: "Staff" };
  const empId = typeof item === "string" ? item : item?.id;
  if (!empId) {
    if (typeof item === "object") {
      return {
        id: "",
        name: item.name || "(không rõ)",
        role: item.role || "Chưa phân công",
        roleTag: item.roleTag || "Staff",
        avatar: item.avatar || "",
        contract: item.contract || "",
        status: item.status || "Nghỉ việc",
        phone: item.phone || "",
      };
    }
    return { id: String(item), name: "(không rõ)", role: "Chưa phân công", roleTag: "Staff" };
  }

  const found = employeesList ? employeesList.find((e) => e.id === empId) : null;
  if (found) {
    return { ...found };
  }

  // Nếu không tìm thấy trong employees nhưng item cũ là object có name
  if (typeof item === "object" && item.name) {
    return {
      id: empId,
      name: item.name,
      role: item.role || "Chưa phân công",
      roleTag: item.roleTag || "Staff",
      avatar: item.avatar || "",
      contract: item.contract || "",
      status: item.status || "Nghỉ việc",
      phone: item.phone || "",
    };
  }

  // Id không tồn tại -> fallback tối thiểu không bao giờ crash
  return {
    id: String(empId),
    name: "(không rõ)",
    role: "Chưa phân công",
    roleTag: "Staff",
    avatar: "",
    contract: "",
    status: "Nghỉ việc",
    phone: "",
  };
}

export function getSavedSchedules(weekMondayIso = null) {
  const db = loadDb();
  const activeEmps = (db.employees || defaultEmployees).filter((e) => e.status !== "Nghỉ việc");
  const rawSched = (weekMondayIso && db.weeklySchedules?.[weekMondayIso]?.schedules)
    ? db.weeklySchedules[weekMondayIso].schedules
    : (db.schedules || generateInitialScheduleDict(activeEmps));
  const employees = db.employees || defaultEmployees;

  // Resolve assigned trong mọi ca làm việc thành object nhân viên đầy đủ (bảo toàn lịch sử phân công)
  const resolved = {};
  Object.entries(rawSched).forEach(([shiftKey, slot]) => {
    if (!slot) {
      resolved[shiftKey] = slot;
      return;
    }
    const assigned = Array.isArray(slot.assigned)
      ? slot.assigned.map((item) => resolveEmployeeInfo(item, employees))
      : [];
    resolved[shiftKey] = {
      ...slot,
      assigned,
    };
  });
  return resolved;
}

export function saveSchedules(schedules, weekMondayIso = null) {
  const db = loadDb();
  const curMonIso = toISO(mondayOf(startOfDay(getNow())));
  const targetWeek = weekMondayIso || curMonIso;

  if (!db.weeklySchedules) db.weeklySchedules = {};

  let normalized = {};
  if (!schedules || typeof schedules !== "object") {
    normalized = schedules;
  } else {
    Object.entries(schedules).forEach(([shiftKey, slot]) => {
      if (!slot) {
        normalized[shiftKey] = slot;
        return;
      }
      const assignedIds = Array.isArray(slot.assigned)
        ? slot.assigned.map((item) => (typeof item === "string" ? item : item?.id)).filter(Boolean)
        : [];
      normalized[shiftKey] = {
        ...slot,
        assigned: assignedIds,
      };
    });
  }

  // Nếu tuần này đã từng công bố, thông báo cho nhân viên bị ảnh hưởng khi sửa đổi
  const wasPublished = db.weeklySchedules[targetWeek]?.status === "published" || (targetWeek === curMonIso && db.isScheduleConfirmed);
  if (wasPublished && typeof normalized === "object" && normalized !== null) {
    const oldSched = db.weeklySchedules[targetWeek]?.schedules || db.schedules || {};
    const affectedEmpIds = new Set();
    const allKeys = new Set([...Object.keys(oldSched), ...Object.keys(normalized)]);
    allKeys.forEach((k) => {
      const oldArr = (oldSched[k]?.assigned || []).map((x) => (typeof x === "string" ? x : x?.id));
      const newArr = (normalized[k]?.assigned || []).map((x) => (typeof x === "string" ? x : x?.id));
      oldArr.forEach((id) => { if (id && !newArr.includes(id)) affectedEmpIds.add(id); });
      newArr.forEach((id) => { if (id && !oldArr.includes(id)) affectedEmpIds.add(id); });
    });

    if (affectedEmpIds.size > 0) {
      affectedEmpIds.forEach((empId) => {
        const emp = (db.employees || []).find((e) => e.id === empId);
        const user = (db.users || []).find((u) => u.id === emp?.userId || u.employeeId === empId);
        if (user) {
          addNotification({
            recipientUserId: user.id,
            title: "Lịch làm việc đã được cập nhật",
            message: `Quản lý vừa điều chỉnh ca làm việc của bạn trong tuần ${targetWeek}. Vui lòng kiểm tra lại.`,
            type: "schedule_updated",
            link: `/employees/schedule?week=${targetWeek}`,
          });
        }
      });
    }
  }

  if (targetWeek === curMonIso) {
    db.schedules = normalized;
  }
  const currentStatus = db.weeklySchedules[targetWeek]?.status || (db.isScheduleConfirmed ? "published" : "draft");
  db.weeklySchedules[targetWeek] = {
    status: currentStatus,
    schedules: normalized,
    publishedAt: currentStatus === "published" ? (db.weeklySchedules[targetWeek]?.publishedAt || new Date().toISOString()) : null,
  };

  saveDb();
  notifyListeners();
  return getSavedSchedules();
}

export function isScheduleConfirmed(weekMondayIso = null) {
  const db = loadDb();
  if (weekMondayIso && db.weeklySchedules?.[weekMondayIso]) {
    return db.weeklySchedules[weekMondayIso].status === "published";
  }
  return !!db.isScheduleConfirmed;
}

export function confirmSchedule(newSchedules, weekMondayIso = null) {
  const db = loadDb();
  const today = startOfDay(getNow());
  const monday = mondayOf(today);
  const curMonIso = toISO(monday);
  const targetWeek = weekMondayIso || curMonIso;

  if (!db.weeklySchedules) db.weeklySchedules = {};

  let normalized = db.schedules || {};
  if (newSchedules) {
    normalized = {};
    Object.entries(newSchedules).forEach(([shiftKey, slot]) => {
      if (!slot) {
        normalized[shiftKey] = slot;
        return;
      }
      const assignedIds = Array.isArray(slot.assigned)
        ? slot.assigned.map((item) => (typeof item === "string" ? item : item?.id)).filter(Boolean)
        : [];
      normalized[shiftKey] = {
        ...slot,
        assigned: assignedIds,
      };
    });
    if (targetWeek === curMonIso) {
      db.schedules = normalized;
    }
  }

  db.weeklySchedules[targetWeek] = {
    status: "published",
    schedules: normalized,
    publishedAt: new Date().toISOString(),
  };
  if (targetWeek === curMonIso) {
    db.isScheduleConfirmed = true;
  }

  // Gửi thông báo công bố lịch làm việc cho toàn bộ nhân viên (Staff)
  const staffUsers = (db.users || []).filter((u) => u.role === "staff" && u.status === "active");
  staffUsers.forEach((u) => {
    addNotification({
      recipientUserId: u.id,
      title: "Lịch làm việc đã được công bố",
      message: `Quản lý đã công bố lịch làm việc chính thức tuần ${targetWeek}. Vui lòng kiểm tra các ca trực của bạn.`,
      type: "schedule_published",
      link: `/employees/schedule?week=${targetWeek}`,
    });
  });

  // Đồng bộ các ca của tuần hiện tại vào db.attendance
  const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const shiftDefsMap = {
    morning: { name: "Sáng", ...SHIFT_DEFS["Sáng"] },
    afternoon: { name: "Chiều", ...SHIFT_DEFS["Chiều"] },
    evening: { name: "Tối", ...SHIFT_DEFS["Tối"] },
  };

  dayKeys.forEach((dKey, dIndex) => {
    const day = addDays(monday, dIndex);
    const iso = toISO(day);

    ["morning", "afternoon", "evening"].forEach((sKey) => {
      const fullKey = `${sKey}_${dKey}`;
      const shiftData = normalized[fullKey];
      if (!shiftData || !shiftData.assigned) return;

      const def = shiftDefsMap[sKey];
      shiftData.assigned.forEach((item) => {
        const empId = typeof item === "string" ? item : item?.id;
        if (!empId) return;
        const id = `${empId}_${iso}_${def.name}`;
        const existing = db.attendance.find((a) => a.id === id);
        if (!existing) {
          const sMin = toMin(def.start);
          const eMin = toMin(def.end);
          db.attendance.push({
            id,
            employeeId: empId,
            iso,
            shiftName: def.name,
            sMin,
            eMin,
            def,
            checkInMin: sMin,
            checkOutMin: eMin,
            adjusted: false,
            adjustmentHistory: [],
          });
        }
      });
    });
  });

  saveDb();
  notifyListeners();
  return true;
}


// ==========================================
// CÁC HÀM TRUY XUẤT VÀ THAO TÁC NGHỈ PHÉP, ĐỔI CA, CA TRỰC MỞ, CA MẪU
// ==========================================
export function getLeaveRequests() {
  const db = loadDb();
  const list = db.leaveRequests || [];
  const employees = db.employees || defaultEmployees;
  const empMap = new Map(employees.map((e) => [e.id, e]));
  const resignedIds = new Set(
    employees.filter((e) => e.status === "Nghỉ việc").map((e) => e.id)
  );
  const activeList = list.filter((req) => !resignedIds.has(req.employeeId));

  return activeList.map((req) => {
    const emp = empMap.get(req.employeeId);
    const rep = req.replacementId ? empMap.get(req.replacementId) : null;

    return {
      ...req,
      employeeName: emp ? emp.name : (req.employeeName || "(không rõ)"),
      employeeRole: emp ? emp.role : (req.employeeRole || "Chưa phân công"),
      roleTag: emp ? emp.roleTag : (req.roleTag || "Staff"),
      replacementName: req.replacementId
        ? (rep ? rep.name : (req.replacementName || "(không rõ)"))
        : (req.replacementName || null),
      replacementRole: req.replacementId
        ? (rep ? rep.role : (req.replacementRole || "Chưa phân công"))
        : (req.replacementRole || null),
    };
  });
}

export function saveLeaveRequests(requests) {
  const db = loadDb();
  if (Array.isArray(requests)) {
    db.leaveRequests = requests.map((req) => {
      // Khi lưu bỏ employeeName, employeeRole, roleTag, replacementName, replacementRole
      const clean = { ...req };
      delete clean.employeeName;
      delete clean.employeeRole;
      delete clean.roleTag;
      delete clean.replacementName;
      delete clean.replacementRole;
      return clean;
    });
  } else {
    db.leaveRequests = requests;
  }
  saveDb();
  notifyListeners();
  return getLeaveRequests();
}

export function getExchangeRequests() {
  const db = loadDb();
  const list = db.shiftExchanges || [];
  const employees = db.employees || defaultEmployees;
  const empMap = new Map(employees.map((e) => [e.id, e]));
  const resignedIds = new Set(
    employees.filter((e) => e.status === "Nghỉ việc").map((e) => e.id)
  );

  // Loại bỏ yêu cầu đổi ca nếu requester hoặc targetEmployee đã nghỉ việc
  const activeList = list.filter(
    (req) => !resignedIds.has(req.requesterId) && (!req.targetEmployeeId || !resignedIds.has(req.targetEmployeeId))
  );

  return activeList.map((req) => {
    const requester = empMap.get(req.requesterId);
    const target = req.targetEmployeeId ? empMap.get(req.targetEmployeeId) : null;

    return {
      ...req,
      requesterName: requester ? requester.name : (req.requesterName || "(không rõ)"),
      requesterRole: requester ? requester.role : (req.requesterRole || "Chưa phân công"),
      requesterRoleTag: requester ? requester.roleTag : (req.requesterRoleTag || "Staff"),
      targetEmployeeName: req.targetEmployeeId
        ? (target ? target.name : (req.targetEmployeeName || "(không rõ)"))
        : null,
      targetEmployeeRole: req.targetEmployeeId
        ? (target ? target.role : (req.targetEmployeeRole || "Chưa phân công"))
        : null,
      targetEmployeeRoleTag: req.targetEmployeeId
        ? (target ? target.roleTag : (req.targetEmployeeRoleTag || "Staff"))
        : null,
    };
  });
}

export function saveExchangeRequests(requests) {
  const db = loadDb();
  if (Array.isArray(requests)) {
    db.shiftExchanges = requests.map((req) => {
      // Khi lưu bỏ requesterName, requesterRole, requesterRoleTag, targetEmployeeName, targetEmployeeRole, targetEmployeeRoleTag
      const clean = { ...req };
      delete clean.requesterName;
      delete clean.requesterRole;
      delete clean.requesterRoleTag;
      delete clean.targetEmployeeName;
      delete clean.targetEmployeeRole;
      delete clean.targetEmployeeRoleTag;
      return clean;
    });
  } else {
    db.shiftExchanges = requests;
  }
  saveDb();
  notifyListeners();
  return getExchangeRequests();
}

export function getOpenShifts() {
  const db = loadDb();
  const resignedIds = new Set(
    (db.employees || []).filter((e) => e.status === "Nghỉ việc").map((e) => e.id)
  );
  const list = db.openShifts || [];
  return list.map((s) => ({
    ...s,
    claims: (s.claims || []).filter((c) => !resignedIds.has(c.employeeId)),
  }));
}

export function saveOpenShifts(shifts) {
  const db = loadDb();
  db.openShifts = shifts;
  saveDb();
  notifyListeners();
  return db.openShifts;
}

export function getShiftTemplates() {
  const db = loadDb();
  return db.shiftConfig?.templates || [];
}

export function saveShiftTemplates(templates) {
  const db = loadDb();
  if (!db.shiftConfig) db.shiftConfig = { ...defaultShiftConfig };
  db.shiftConfig.templates = templates;
  saveDb();
  notifyListeners();
  return db.shiftConfig.templates;
}

// ==========================================
// CÁC HÀM ĐỒNG BỘ NGHIỆP VỤ VÀO SỔ CÁI CHẤM CÔNG (ATTENDANCE SYNC - K5, K7, K6)
// ==========================================

export function syncAttendanceExchange({
  requesterId,
  targetEmployeeId,
  requesterShift,
  targetShift,
  exchangeType,
  reqId,
}) {
  const db = loadDb();
  if (!db.attendance) db.attendance = [];

  const shiftDefsMap = {
    morning: { name: "Sáng", ...SHIFT_DEFS["Sáng"] },
    afternoon: { name: "Chiều", ...SHIFT_DEFS["Chiều"] },
    evening: { name: "Tối", ...SHIFT_DEFS["Tối"] },
  };

  const getDef = (shiftId, shiftName) => {
    if (shiftDefsMap[shiftId]) return shiftDefsMap[shiftId];
    if (shiftName && SHIFT_DEFS[shiftName]) return { name: shiftName, ...SHIFT_DEFS[shiftName] };
    return { name: "Sáng", ...SHIFT_DEFS["Sáng"] };
  };

  const iso1 = requesterShift.isoDate;
  const def1 = getDef(requesterShift.shiftId, requesterShift.shiftName);
  const sMin1 = toMin(def1.start);
  const eMin1 = toMin(def1.end);

  const now = getNow();
  const shiftEnd1 = new Date(`${iso1}T${def1.end || "12:00"}`);
  const isPast1 = shiftEnd1 <= now;

  if (exchangeType === "swap" && targetShift) {
    const iso2 = targetShift.isoDate;
    const def2 = getDef(targetShift.shiftId, targetShift.shiftName);
    const sMin2 = toMin(def2.start);
    const eMin2 = toMin(def2.end);
    const shiftEnd2 = new Date(`${iso2}T${def2.end || "12:00"}`);
    const isPast2 = shiftEnd2 <= now;

    // 1. Ca 1: Chuyển từ requesterId sang targetEmployeeId
    const rec1Index = db.attendance.findIndex(
      (a) =>
        a.employeeId === requesterId &&
        a.iso === iso1 &&
        (a.shiftName === def1.name || (requesterShift.shiftName && a.shiftName.includes(def1.name)))
    );
    if (rec1Index !== -1) {
      db.attendance[rec1Index].employeeId = targetEmployeeId;
      db.attendance[rec1Index].id = `${targetEmployeeId}_${iso1}_${def1.name}`;
      if (!db.attendance[rec1Index].adjustmentHistory) db.attendance[rec1Index].adjustmentHistory = [];
      db.attendance[rec1Index].adjustmentHistory.push({
        at: new Date().toISOString(),
        note: `Hoán đổi ca theo đơn ${reqId}: chuyển từ ${requesterId} sang ${targetEmployeeId}`,
      });
    } else {
      db.attendance.push({
        id: `${targetEmployeeId}_${iso1}_${def1.name}`,
        employeeId: targetEmployeeId,
        iso: iso1,
        shiftName: def1.name,
        sMin: sMin1,
        eMin: eMin1,
        def: def1,
        checkInMin: isPast1 ? sMin1 : null,
        checkOutMin: isPast1 ? eMin1 : null,
        adjusted: false,
        adjustmentHistory: [{ at: new Date().toISOString(), note: `Nhận ca hoán đổi theo đơn ${reqId}` }],
      });
    }

    // 2. Ca 2: Chuyển từ targetEmployeeId sang requesterId
    const rec2Index = db.attendance.findIndex(
      (a) =>
        a.employeeId === targetEmployeeId &&
        a.iso === iso2 &&
        (a.shiftName === def2.name || (targetShift.shiftName && a.shiftName.includes(def2.name)))
    );
    if (rec2Index !== -1) {
      db.attendance[rec2Index].employeeId = requesterId;
      db.attendance[rec2Index].id = `${requesterId}_${iso2}_${def2.name}`;
      if (!db.attendance[rec2Index].adjustmentHistory) db.attendance[rec2Index].adjustmentHistory = [];
      db.attendance[rec2Index].adjustmentHistory.push({
        at: new Date().toISOString(),
        note: `Hoán đổi ca theo đơn ${reqId}: chuyển từ ${targetEmployeeId} sang ${requesterId}`,
      });
    } else {
      db.attendance.push({
        id: `${requesterId}_${iso2}_${def2.name}`,
        employeeId: requesterId,
        iso: iso2,
        shiftName: def2.name,
        sMin: sMin2,
        eMin: eMin2,
        def: def2,
        checkInMin: isPast2 ? sMin2 : null,
        checkOutMin: isPast2 ? eMin2 : null,
        adjusted: false,
        adjustmentHistory: [{ at: new Date().toISOString(), note: `Nhận ca hoán đổi theo đơn ${reqId}` }],
      });
    }
  } else {
    // Cover: Chuyển ca của requesterId sang targetEmployeeId
    const rec1Index = db.attendance.findIndex(
      (a) =>
        a.employeeId === requesterId &&
        a.iso === iso1 &&
        (a.shiftName === def1.name || (requesterShift.shiftName && a.shiftName.includes(def1.name)))
    );
    if (rec1Index !== -1) {
      db.attendance[rec1Index].employeeId = targetEmployeeId;
      db.attendance[rec1Index].id = `${targetEmployeeId}_${iso1}_${def1.name}`;
      if (!db.attendance[rec1Index].adjustmentHistory) db.attendance[rec1Index].adjustmentHistory = [];
      db.attendance[rec1Index].adjustmentHistory.push({
        at: new Date().toISOString(),
        note: `Nhận làm thay theo đơn ${reqId}: chuyển từ ${requesterId} sang ${targetEmployeeId}`,
      });
    } else {
      db.attendance.push({
        id: `${targetEmployeeId}_${iso1}_${def1.name}`,
        employeeId: targetEmployeeId,
        iso: iso1,
        shiftName: def1.name,
        sMin: sMin1,
        eMin: eMin1,
        def: def1,
        checkInMin: isPast1 ? sMin1 : null,
        checkOutMin: isPast1 ? eMin1 : null,
        adjusted: false,
        adjustmentHistory: [{ at: new Date().toISOString(), note: `Nhận làm thay theo đơn ${reqId}` }],
      });
    }
  }

  saveDb();
  notifyListeners();
  return true;
}

export function syncAttendanceLeave({ employeeId, isoDate, shiftId, shiftName, leaveType, leaveId, isApproved }) {
  const db = loadDb();
  if (!db.attendance) db.attendance = [];

  const shiftDefsMap = {
    morning: { name: "Sáng", ...SHIFT_DEFS["Sáng"] },
    afternoon: { name: "Chiều", ...SHIFT_DEFS["Chiều"] },
    evening: { name: "Tối", ...SHIFT_DEFS["Tối"] },
  };
  const def = shiftDefsMap[shiftId] || { name: "Sáng", ...SHIFT_DEFS["Sáng"] };

  const recIndex = db.attendance.findIndex(
    (a) =>
      a.employeeId === employeeId &&
      a.iso === isoDate &&
      (a.shiftName === def.name || (shiftName && a.shiftName.includes(def.name)))
  );

  if (isApproved) {
    if (recIndex !== -1) {
      db.attendance[recIndex].onLeave = true;
      db.attendance[recIndex].leaveType = leaveType;
      db.attendance[recIndex].leaveId = leaveId;
      db.attendance[recIndex].checkInMin = null;
      db.attendance[recIndex].checkOutMin = null;
      if (!db.attendance[recIndex].adjustmentHistory) db.attendance[recIndex].adjustmentHistory = [];
      db.attendance[recIndex].adjustmentHistory.push({
        at: new Date().toISOString(),
        note: `Nghỉ phép theo đơn ${leaveId}`,
      });
    } else {
      db.attendance.push({
        id: `${employeeId}_${isoDate}_${def.name}`,
        employeeId,
        iso: isoDate,
        shiftName: def.name,
        sMin: toMin(def.start),
        eMin: toMin(def.end),
        def,
        checkInMin: null,
        checkOutMin: null,
        onLeave: true,
        leaveType,
        leaveId,
        adjusted: false,
        adjustmentHistory: [{ at: new Date().toISOString(), note: `Nghỉ phép theo đơn ${leaveId}` }],
      });
    }
  } else {
    if (recIndex !== -1) {
      db.attendance[recIndex].onLeave = false;
      delete db.attendance[recIndex].leaveType;
      delete db.attendance[recIndex].leaveId;
    }
  }

  saveDb();
  notifyListeners();
  return true;
}

export function syncAttendanceOpenShiftClaim({ openShift, employee }) {
  const db = loadDb();
  if (!db.attendance) db.attendance = [];

  const shiftDefsMap = {
    morning: { name: "Sáng", ...SHIFT_DEFS["Sáng"] },
    afternoon: { name: "Chiều", ...SHIFT_DEFS["Chiều"] },
    evening: { name: "Tối", ...SHIFT_DEFS["Tối"] },
  };
  const def =
    shiftDefsMap[openShift.shiftCode] || {
      name: openShift.shiftName || "Sáng",
      ...SHIFT_DEFS[openShift.shiftName || "Sáng"],
    };
  const sMin = toMin(openShift.startTime || def.start);
  const eMin = toMin(openShift.endTime || def.end);

  const existingIndex = db.attendance.findIndex(
    (a) => a.employeeId === employee.employeeId && a.iso === openShift.date && a.shiftName === def.name
  );

  if (existingIndex !== -1) {
    db.attendance[existingIndex].openShiftBonus = Number(openShift.bonus) || 0;
    db.attendance[existingIndex].openShiftId = openShift.id;
    if (!db.attendance[existingIndex].adjustmentHistory) db.attendance[existingIndex].adjustmentHistory = [];
    db.attendance[existingIndex].adjustmentHistory.push({
      at: new Date().toISOString(),
      note: `Nhận Ca trực mở ${openShift.id} (thưởng +${openShift.bonus}đ)`,
    });
  } else {
    db.attendance.push({
      id: `${employee.employeeId}_${openShift.date}_${def.name}`,
      employeeId: employee.employeeId,
      iso: openShift.date,
      shiftName: def.name,
      sMin,
      eMin,
      def,
      checkInMin: sMin,
      checkOutMin: eMin,
      openShiftBonus: Number(openShift.bonus) || 0,
      openShiftId: openShift.id,
      adjusted: false,
      adjustmentHistory: [
        {
          at: new Date().toISOString(),
          note: `Nhận Ca trực mở ${openShift.id} (thưởng +${openShift.bonus}đ)`,
        },
      ],
    });
  }

  // Đồng bộ cả vào db.schedules nếu có
  if (db.schedules) {
    const day = new Date(openShift.date);
    const dayIndex = (day.getDay() + 6) % 7;
    const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const dayKey = dayKeys[dayIndex];
    if (dayKey && openShift.shiftCode) {
      const shiftKey = `${openShift.shiftCode}_${dayKey}`;
      if (db.schedules[shiftKey]) {
        const assigned = db.schedules[shiftKey].assigned || [];
        const empId = employee.employeeId || employee.id;
        const alreadyAssigned = assigned.some(
          (e) => (typeof e === "string" ? e : e.id) === empId
        );
        if (!alreadyAssigned) {
          const empRecord = (db.employees || []).find((e) => e.id === empId);
          const assignedObj = empRecord
            ? { ...empRecord }
            : {
                id: empId,
                name: employee.name || empId,
                role: employee.roleTags?.[0] || employee.role || "Nhân viên",
                roleTag: employee.roleTags?.[0] || employee.roleTag || "Nhân viên",
                hourlyWage: 30000,
              };
          db.schedules[shiftKey].assigned = [...assigned, assignedObj];
        }
      }
    }
  }

  saveDb();
  notifyListeners();
  return true;
}




// =============================================================================
// US08 & US09: KHẢ NĂNG LÀM VIỆC CỦA NHÂN VIÊN (STAFF AVAILABILITY)
// =============================================================================

/**
 * Khởi tạo lịch rảnh đã đăng ký của nhân viên theo tuần (US08 / US09)
 * Nguồn dữ liệu giả lập chuẩn hóa ban đầu, hỗ trợ tuần hiện tại và tuần kế tiếp.
 */
export function buildInitialAvailabilities(baseDate = getNow()) {
  const currentMonday = mondayOf(startOfDay(baseDate));
  const nextMonday = addDays(currentMonday, 7);
  const currentMondayIso = toISO(currentMonday);
  const nextMondayIso = toISO(nextMonday);

  // Mẫu tuần kế tiếp (mặc định xem): NV001, NV002, NV003, NV005 đã gửi; NV004 chưa đăng ký
  const patternNextWeek = {
    NV001: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T15:30:00`,
      // 15 Rảnh, 6 Bận = 21 ô
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "busy",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "available",
        "2_Sáng": "busy", "2_Chiều": "available", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "busy",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "busy",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV002: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T16:15:00`,
      // 14 Rảnh, 7 Bận = 21 ô
      slots: {
        "0_Sáng": "busy", "0_Chiều": "available", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "busy",
        "3_Sáng": "busy", "3_Chiều": "available", "3_Tối": "available",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "busy",
        "5_Sáng": "available", "5_Chiều": "busy", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV003: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T17:00:00`,
      // 13 Rảnh, 8 Bận = 21 ô
      slots: {
        "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
        "2_Sáng": "busy", "2_Chiều": "available", "2_Tối": "busy",
        "3_Sáng": "available", "3_Chiều": "busy", "3_Tối": "available",
        "4_Sáng": "available", "4_Chiều": "available", "4_Tối": "busy",
        "5_Sáng": "busy", "5_Chiều": "available", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "available",
      },
    },
    NV005: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T18:20:00`,
      // 16 Rảnh, 5 Bận = 21 ô
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "available",
        "1_Sáng": "busy", "1_Chiều": "available", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "busy",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "available", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "busy", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV007: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T18:45:00`,
      // 15 Rảnh, 6 Bận = 21 ô. Bận chiều T3 & chiều T6 cùng NV002 -> thiếu Barista demo OS001, OS002
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "busy",
        "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "busy",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "busy",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV008: {
      submittedAt: `${toISO(addDays(currentMonday, 4))}T19:10:00`,
      // 15 Rảnh, 6 Bận = 21 ô. Bận tối T6 cùng NV001 -> thiếu Phục vụ / Shift_Leader demo OS003
      slots: {
        "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "busy", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "busy", "3_Tối": "available",
        "4_Sáng": "available", "4_Chiều": "available", "4_Tối": "busy",
        "5_Sáng": "available", "5_Chiều": "busy", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "available",
      },
    },
  };

  // Mẫu tuần hiện tại: cả 5 nhân viên đang làm việc đều đã gửi đăng ký
  const patternCurrentWeek = {
    NV001: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T14:10:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "busy",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "available",
      },
    },
    NV002: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T15:20:00`,
      slots: {
        "0_Sáng": "busy", "0_Chiều": "available", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
        "2_Sáng": "available", "2_Chiều": "busy", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "busy", "4_Chiều": "available", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV003: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T16:05:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "available",
        "3_Sáng": "busy", "3_Chiều": "available", "3_Tối": "available",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "busy",
        "6_Sáng": "busy", "6_Chiều": "available", "6_Tối": "available",
      },
    },
    NV004: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T16:45:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "busy",
        "1_Sáng": "busy", "1_Chiều": "available", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "busy", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "available", "4_Tối": "available",
        "5_Sáng": "busy", "5_Chiều": "available", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "available",
      },
    },
    NV005: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T17:30:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "busy",
        "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
        "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "busy", "4_Chiều": "available", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "available",
      },
    },
      NV007: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T17:50:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
        "2_Sáng": "busy", "2_Chiều": "available", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "busy",
        "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
      },
    },
    NV008: {
      submittedAt: `${toISO(addDays(currentMonday, -3))}T18:15:00`,
      slots: {
        "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
        "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
        "2_Sáng": "busy", "2_Chiều": "available", "2_Tối": "available",
        "3_Sáng": "available", "3_Chiều": "busy", "3_Tối": "available",
        "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
        "5_Sáng": "available", "5_Chiều": "busy", "5_Tối": "available",
        "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "available",
      },
    },
  };

  const list = [];
  Object.entries(patternNextWeek).forEach(([empId, data]) => {
    list.push({
      id: `avail_${empId}_${nextMondayIso}`,
      employeeId: empId,
      weekMonday: nextMondayIso,
      submittedAt: data.submittedAt,
      slots: data.slots,
    });
  });
  Object.entries(patternCurrentWeek).forEach(([empId, data]) => {
    list.push({
      id: `avail_${empId}_${currentMondayIso}`,
      employeeId: empId,
      weekMonday: currentMondayIso,
      submittedAt: data.submittedAt,
      slots: data.slots,
    });
  });

  return list;
}

/**
 * Lấy dữ liệu khả năng làm việc theo tuần cho Manager (US09)
 * Ràng buộc:
 * 1. Mặc định là tuần kế tiếp nếu không truyền tuần.
 * 2. Nhân viên có status === 'Nghỉ việc' bị loại bỏ hoàn toàn.
 * 3. Nhân viên chưa gửi đăng ký hiển thị 'Chưa đăng ký', không tính là Rảnh.
 * 4. Chú thích ca lấy động từ db.shiftConfig.shifts (US10).
 * 5. Tổng Rảnh + Bận khớp chính xác tổng số ô của nhân viên đã đăng ký.
 */
export function getWeeklyAvailability(weekMondayIso) {
  const db = loadDb();
  const currentMonday = mondayOf(startOfDay(getNow()));
  const targetMondayIso = weekMondayIso || toISO(addDays(currentMonday, 7));
  const targetMonday = new Date(targetMondayIso);

  // Danh mục ca lấy từ cấu hình US10 (chỉ lấy ca đang kích hoạt)
  const shiftList = (db.shiftConfig?.shifts || []).filter((s) => s.active !== false);

  // Loại bỏ hoàn toàn nhân viên trạng thái 'Nghỉ việc' và Quản lý
  const activeEmployees = (db.employees || []).filter(
    (e) => e.status !== "Nghỉ việc" && e.role !== "manager" && e.role !== "Quản lý" && e.roleTag !== "Manager"
  );

  // 7 cột Thứ 2 đến Chủ nhật kèm ngày cụ thể
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(targetMonday, i);
    const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
    const dIso = toISO(d);
    return {
      dayIndex: i,
      dayName: dayNames[i],
      dateIso: dIso,
      dateVn: toVN(dIso).slice(0, 5), // 'dd/mm'
    };
  });

  const availList = db.availabilities || [];

  let totalAvailable = 0;
  let totalBusy = 0;
  let registeredCount = 0;

  const employees = activeEmployees.map((emp) => {
    const reg = availList.find((a) => a.employeeId === emp.id && a.weekMonday === targetMondayIso);
    const registered = Boolean(reg && reg.submittedAt);
    let slots = {};
    if (registered) {
      registeredCount++;
      slots = reg.slots || {};
      days.forEach((day) => {
        shiftList.forEach((shift) => {
          const val = slots[`${day.dayIndex}_${shift.name}`];
          if (val === "available") {
            totalAvailable++;
          } else if (val === "busy") {
            totalBusy++;
          }
        });
      });
    }

    return {
      id: emp.id,
      name: emp.name,
      role: emp.role,
      roleTag: emp.roleTag,
      contract: emp.contract,
      status: emp.status,
      email: emp.email,
      phone: emp.phone,
      avatar: emp.avatar,
      registered,
      submittedAt: reg?.submittedAt || null,
      slots,
    };
  });

  const unregisteredCount = activeEmployees.length - registeredCount;
  const sundayDate = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sundayDate))}`;

  return {
    weekMonday: targetMondayIso,
    weekLabel,
    days,
    shifts: shiftList,
    employees,
    summary: {
      totalEmployees: activeEmployees.length,
      registeredCount,
      unregisteredCount,
      totalAvailable,
      totalBusy,
    },
  };
}

/**
 * Lưu đăng ký lịch rảnh của nhân viên cho 1 tuần (US08)
 * - Tự động cập nhật số phiên bản (version)
 * - Phát hiện xung đột ghi đè (Optimistic Locking CONFLICT)
 * - Máy trạng thái (assertTransition)
 * - Lưu vết lịch sử thay đổi (logs audit trail)
 * - Tạo thông báo tự động cho Quản lý (addNotification)
 */
export function saveStaffAvailability(employeeId, weekMondayIso, slots, options = {}) {
  const { expectedVersion = null, userId = null } = options;
  const db = loadDb();
  if (!db.availabilities) db.availabilities = [];

  const emp = (db.employees || []).find((e) => e.id === employeeId);
  const createdByUserId = userId || emp?.userId || employeeId;

  const existingIdx = db.availabilities.findIndex(
    (a) => a.employeeId === employeeId && a.weekMonday === weekMondayIso
  );

  const nowIso = new Date().toISOString();
  let record;

  if (existingIdx >= 0) {
    const existing = db.availabilities[existingIdx];

    // CONFLICT: Phát hiện xung đột khi sửa đồng thời
    if (expectedVersion != null && existing.version != null && existing.version !== expectedVersion) {
      throw new AppError(
        ERROR_CODES.CONFLICT,
        "Dữ liệu vừa được cập nhật, vui lòng tải lại.",
        409,
        { currentVersion: existing.version, expectedVersion }
      );
    }

    // STATE TRANSITION: Chuyển đổi trạng thái qua máy trạng thái duy nhất
    assertTransition("availability", existing.status || "submitted", "submitted");

    const newVersion = (existing.version || 1) + 1;
    const existingLogs = Array.isArray(existing.logs) ? existing.logs : [];

    record = {
      ...existing,
      type: "availability",
      slots: slots || {},
      status: "submitted",
      version: newVersion,
      updatedAt: nowIso,
      submittedAt: nowIso,
      logs: [
        ...existingLogs,
        {
          at: nowIso,
          action: "updated",
          userId: createdByUserId,
          note: `Cập nhật lịch rảnh lần ${newVersion}`,
        },
      ],
    };
    db.availabilities[existingIdx] = record;
  } else {
    record = {
      id: `avail_${employeeId}_${weekMondayIso}`,
      type: "availability",
      employeeId,
      createdByUserId,
      weekMonday: weekMondayIso,
      status: "submitted",
      slots: slots || {},
      version: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
      submittedAt: nowIso,
      handledByUserId: null,
      rejectReason: "",
      logs: [
        {
          at: nowIso,
          action: "created",
          userId: createdByUserId,
          note: "Gửi đăng ký lịch rảnh lần đầu",
        },
      ],
    };
    db.availabilities.push(record);
  }

  // THÔNG BÁO TỰ ĐỘNG GỬI QUẢN LÝ (SERVICE CREATES NOTIFICATION)
  addNotification({
    recipientUserId: "manager",
    title: "Đăng ký lịch rảnh mới",
    message: `Nhân viên ${emp?.name || employeeId} đã gửi đăng ký lịch rảnh tuần ${weekMondayIso}.`,
    type: "availability_submitted",
    link: "/manager/availability",
    relatedId: record.id,
  });

  saveDb();
  notifyListeners();
  return record;
}

// =============================================================================
// QUẢN LÝ THÔNG BÁO (NOTIFICATIONS STORE - US / SYSTEM)
// =============================================================================
export function getNotifications(userId) {
  const db = loadDb();
  if (!db.notifications) return [];
  if (!userId) return db.notifications.map((n) => ({ ...n, read: Boolean(n.isRead || n.read) }));

  const matchedIds = new Set([userId]);
  const emp = (db.employees || []).find((e) => e.id === userId || e.userId === userId);
  if (emp) {
    matchedIds.add(emp.id);
    if (emp.userId) matchedIds.add(emp.userId);
  }

  const targetUser =
    (db.users || []).find((u) => u.id === userId || u.employeeId === userId) ||
    (emp?.userId ? (db.users || []).find((u) => u.id === emp.userId) : null) ||
    (userId === "QL001" || userId === "USR-MGR-001" || userId === "manager"
      ? (db.users || []).find((u) => u.role === "manager")
      : null);

  if (targetUser) {
    matchedIds.add(targetUser.id);
    if (targetUser.employeeId) matchedIds.add(targetUser.employeeId);
    if (targetUser.role === "manager") {
      matchedIds.add("QL001");
      matchedIds.add("USR-MGR-001");
      matchedIds.add("manager");
    }
  }

  return db.notifications
    .filter((n) => matchedIds.has(n.recipientUserId))
    .map((n) => ({ ...n, read: Boolean(n.isRead || n.read) }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function addNotification({ recipientUserId, title, message, type = "general", link = "", relatedId = null }) {
  const db = loadDb();
  if (!db.notifications) db.notifications = [];

  const createdNotifications = [];
  const nowIso = new Date().toISOString();

  if (recipientUserId === "manager") {
    const managers = (db.users || []).filter((u) => u.role === "manager");
    managers.forEach((m) => {
      const notif = {
        id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
        recipientUserId: m.id,
        title,
        message,
        type,
        link,
        relatedId,
        isRead: false,
        read: false,
        createdAt: nowIso,
      };
      db.notifications.unshift(notif);
      createdNotifications.push(notif);
    });
  } else {
    const notif = {
      id: `NOTIF-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      recipientUserId,
      title,
      message,
      type,
      link,
      relatedId,
      isRead: false,
      read: false,
      createdAt: nowIso,
    };
    db.notifications.unshift(notif);
    createdNotifications.push(notif);
  }

  saveDb();
  notifyListeners();
  return createdNotifications;
}

export function markNotificationRead(id, userId) {
  const db = loadDb();
  if (!db.notifications) return null;
  const target = db.notifications.find((n) => n.id === id && (!userId || n.recipientUserId === userId));
  if (target) {
    target.isRead = true;
    target.read = true;
    target.readAt = new Date().toISOString();
    target.read_at = target.readAt;
    saveDb();
    notifyListeners();
  }
  return target;
}

export function markAllNotificationsRead(userId) {
  const db = loadDb();
  if (!db.notifications) return [];
  const updated = [];
  const nowIso = new Date().toISOString();
  db.notifications.forEach((n) => {
    if (!userId || n.recipientUserId === userId) {
      if (!n.isRead) {
        n.isRead = true;
        n.readAt = nowIso;
        updated.push(n);
      }
    }
  });
  if (updated.length > 0) {
    saveDb();
    notifyListeners();
  }
  return updated;
}


export function resetDemoData({ clearClock = true } = {}) {
  if (clearClock) clearDemoNow();
  if (typeof localStorage !== "undefined") {
    localStorage.removeItem(DB_STORAGE_KEY);
    localStorage.removeItem("SMART_SCHEDULING_LEAVE_DATA_V1");
    localStorage.removeItem("SMART_SCHEDULING_SHIFT_EXCHANGE_DATA");
    localStorage.removeItem("SMART_SCHEDULING_OPEN_SHIFTS_V2");
    localStorage.removeItem("smart_scheduling_shift_templates");
    if (clearClock) localStorage.removeItem("smart_scheduling_demo_now");
  }
  return initDb(getNow());
}
