// =============================================================================
// File: src/services/openShiftService.js
// Tầng: Service - Nghiệp vụ và tương tác dữ liệu Ca trực mở (US18, US19)
// =============================================================================

import {
  ROLES,
  MAX_NEEDED,
  MAX_NOTE,
  dayLabel,
  startOf,
  statusOf,
  weekdayOf,
  fmtDate,
  getCancelRule,
  getEditRule,
  validateOpenShift,
  validateClaim,
  isEligible,
  isClaimedBy,
  toISO,
  parseISO,
  todayISO,
  addDaysISO,
  getSavedOpenShifts,
  saveOpenShifts,
} from "../mocks/openShiftMock.js";
import { getCurrentUser } from "./authService.js";

export {
  ROLES,
  MAX_NEEDED,
  MAX_NOTE,
  dayLabel,
  startOf,
  statusOf,
  weekdayOf,
  fmtDate,
  getCancelRule,
  getEditRule,
  validateOpenShift,
  validateClaim,
  isEligible,
  isClaimedBy,
  toISO,
  parseISO,
  todayISO,
  addDaysISO,
  getSavedOpenShifts,
  saveOpenShifts,
};

const businessError = (message) => Object.assign(new Error(message), { business: true });

function find(list, id) {
  const s = list.find((x) => x.id === id);
  if (!s) throw businessError("Không tìm thấy ca trực mở, vui lòng tải lại danh sách.");
  return s;
}

const commit = (list, shift) => {
  const next = { ...shift, version: (shift.version ?? 1) + 1 };
  saveOpenShifts(list.map((s) => (s.id === next.id ? next : s)));
  return next;
};

export const getOpenShifts = async (params) => {
  let list = getSavedOpenShifts();
  if (params?.status === "open") {
    list = list.filter((s) => !s.cancelled && (s.claims?.length || 0) < s.needed);
  } else if (params?.status === "filled") {
    list = list.filter((s) => (s.claims?.length || 0) >= s.needed);
  }
  return list;
};

export async function createOpenShift(p) {
  // BACKEND: Tạo ca trực mở mới vào bảng open_shifts, kiểm tra thông tin hợp lệ, gửi thông báo cho nhân viên phù hợp
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền tạo ca trực mở.");
  }
  const list = getSavedOpenShifts();
  const err = validateOpenShift(p, list);
  if (err) throw businessError(err);

  const n = Math.max(0, ...list.map((s) => Number(s.id?.replace(/\D/g, "") || 0))) + 1;
  const shift = {
    ...p,
    id: `OS${String(n).padStart(3, "0")}`,
    needed: Number(p.needed),
    bonus: Number(p.bonus) || 0,
    note: (p.note ?? "").trim(),
    cancelled: false,
    version: 1,
    claims: [],
  };
  saveOpenShifts([shift, ...list]);
  return shift;
}

export async function updateOpenShift(p) {
  // BACKEND: Cập nhật thông tin ca trực mở trong bảng open_shifts
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền chỉnh sửa ca trực mở.");
  }
  const list = getSavedOpenShifts();
  const s = find(list, p.id);
  const rule = getEditRule(s);
  if (!rule.allowed) throw businessError(rule.reason);
  if (rule.locked && (p.date !== s.date || p.shiftCode !== s.shiftCode || p.role !== s.role || Number(p.bonus) !== s.bonus))
    throw businessError(rule.reason);
  const err = validateOpenShift(p, list);
  if (err) throw businessError(err);
  return commit(list, { ...s, ...p, needed: Number(p.needed), bonus: Number(p.bonus) || 0, note: (p.note ?? "").trim() });
}

export async function cancelOpenShift(id) {
  // BACKEND: Hủy ca trực mở (nếu chưa có ai nhận), đánh dấu status = cancelled trong bảng open_shifts
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền hủy ca trực mở.");
  }
  const list = getSavedOpenShifts();
  const s = find(list, id);
  const rule = getCancelRule(s);
  if (!rule.allowed) throw businessError(rule.reason);
  commit(list, { ...s, cancelled: true });
  return { action: "cancelled" };
}

export const acceptOpenShift = (id, data, expectedVersion) =>
  claimOpenShift(id, data, expectedVersion);

export async function claimOpenShift(shiftId, employee, expectedVersion) {
  // BACKEND: Nhân viên nhận ca trực mở. Kiểm tra kỳ lương chưa chốt sổ, ca chưa diễn ra, nhân viên không trùng lịch/nghỉ việc, giải quyết race condition bằng Optimistic Locking (SELECT FOR UPDATE). Sau khi nhận thành công: ghi nhận claim, tự động cập nhật lịch làm việc (schedules), tạo dòng chấm công (attendance) kèm phụ cấp bonus, và gửi thông báo cho Manager và Staff.
  let actualShiftId = shiftId;
  let actualEmployee = employee;
  let actualVersion = expectedVersion;

  if (typeof shiftId === "object" && shiftId !== null) {
    actualShiftId = shiftId.shiftId || shiftId.id;
    actualEmployee = shiftId.employee || {
      employeeId: shiftId.employeeId || shiftId.id,
      name: shiftId.name,
      phone: shiftId.phone,
      roleTags: shiftId.roleTags,
    };
    actualVersion = shiftId.version ?? shiftId.expectedVersion;
  }

  const list = getSavedOpenShifts();
  const s = find(list, actualShiftId);

  const empId = actualEmployee?.employeeId || actualEmployee?.id || "NV001";
  const err = validateClaim(s, actualEmployee, list);
  if (err) throw businessError(err);
  if (actualVersion !== undefined && s.version !== actualVersion)
    throw businessError("Ca này vừa được cập nhật, vui lòng tải lại danh sách rồi nhận lại.");

  const claim = {
    id: `C${Date.now()}`,
    employeeId: empId,
    name: actualEmployee?.name || empId,
    phone: actualEmployee?.phone ?? "",
    claimedAt: new Date().toISOString(),
  };
  const next = commit(list, { ...s, claims: [...(s.claims || []), claim] });

  return { ok: true, shift: next, filled: next.claims.length >= next.needed, bonus: next.bonus };
}

export const subscribeOpenShift = () => {
  return () => {};
};

export default {
  ROLES,
  MAX_NEEDED,
  MAX_NOTE,
  dayLabel,
  statusOf,
  weekdayOf,
  fmtDate,
  getCancelRule,
  getEditRule,
  validateOpenShift,
  validateClaim,
  isEligible,
  isClaimedBy,
  toISO,
  parseISO,
  todayISO,
  addDaysISO,
  getOpenShifts,
  createOpenShift,
  updateOpenShift,
  cancelOpenShift,
  acceptOpenShift,
  claimOpenShift,
  subscribeOpenShift,
};
