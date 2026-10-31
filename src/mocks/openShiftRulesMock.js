// MOCK-ONLY: xóa khi có backend.
// =============================================================================
// File: src/mocks/openShiftRulesMock.js
// Tầng: Kho dữ liệu giả / Quy tắc nghiệp vụ mock (US15 / US16 - Ca trực mở)
// Liên quan: Tính trạng thái động, kiểm tra hợp lệ và điều kiện nhận/sửa/hủy ca mở
// =============================================================================

import { getNow } from "./dateUtils.js";

// Role_Tag chuẩn theo tài liệu nghiệp vụ
export const ROLES = ["Shift_Leader", "Barista", "Cashier"];
export const MAX_NEEDED = 10;
export const MAX_NOTE = 200;

// ---------- Các hàm tiện ích ngày giờ trong ca trực mở ----------
const pad = (n) => String(n).padStart(2, "0");
const WEEKDAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];

export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parseISO = (iso) => {
  if (!iso || typeof iso !== "string") return new Date();
  const parts = iso.split("-").map(Number);
  if (parts.length < 3 || parts.some(isNaN)) return new Date();
  const [y, m, d] = parts;
  return new Date(y, m - 1, d);
};

export const todayISO = (now = getNow()) => toISO(now);

export const addDaysISO = (iso, n) => {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};

export const fmtDate = (iso) => {
  if (!iso || typeof iso !== "string") return "";
  const parts = iso.split("-");
  return parts.length === 3 ? parts.reverse().join("/") : iso;
};

export const weekdayOf = (iso) => {
  if (!iso || typeof iso !== "string") return "";
  const d = parseISO(iso);
  const day = d.getDay();
  return isNaN(day) ? "" : WEEKDAYS[day];
};

export const dayLabel = (iso) => {
  if (!iso || typeof iso !== "string") return "";
  const w = weekdayOf(iso);
  const f = fmtDate(iso);
  return w && f ? `${w}, ${f}` : iso;
};

/**
 * Tính thời điểm bắt đầu ca (Date object)
 */
export const startOf = (s) => {
  const startTime = s?.startTime || s?.start || "00:00";
  const [h, m] = String(startTime).split(":").map(Number);
  const d = parseISO(s?.date || "2026-10-26");
  d.setHours(h, m, 0, 0);
  return d;
};

/**
 * Kiểm tra hai ca có bị trùng giờ nhau trong cùng ngày không
 */
export const overlaps = (a, b) => {
  const aStart = a?.startTime || a?.start || "00:00";
  const aEnd = a?.endTime || a?.end || "00:00";
  const bStart = b?.startTime || b?.start || "00:00";
  const bEnd = b?.endTime || b?.end || "00:00";
  return a?.date === b?.date && aStart < bEnd && bStart < aEnd;
};

// ---------- Quản lý danh sách người nhận ca ----------
export const isClaimedBy = (s, employeeId) => (s.claims || []).some((c) => c.employeeId === employeeId);
export const approvedOf = (s) => s?.claims || s?.registrations?.filter((r) => r.status === "approved") || [];

/**
 * Suy ra trạng thái động của ca trực mở: open, filled, closed, cancelled
 */
export function statusOf(s, now = getNow()) {
  if (s.cancelled) return "cancelled";
  if ((s.claims || []).length >= s.needed) return "filled";
  if (startOf(s) <= now) return "closed";
  return "open";
}

const WHY_NOT_OPEN = {
  filled: "Ca đã có đủ người nhận.",
  closed: "Ca đã quá giờ bắt đầu nên không còn nhận ca.",
  cancelled: "Ca đã bị hủy, chỉ lưu lại để xem lịch sử.",
};

/**
 * Kiểm tra quyền sửa ca mở
 */
export function getEditRule(s, now = getNow()) {
  const st = statusOf(s, now);
  if (st !== "open") return { allowed: false, reason: `Không thể sửa. ${WHY_NOT_OPEN[st]}` };
  const locked = (s.claims || []).length > 0;
  return {
    allowed: true,
    locked,
    minNeeded: Math.max(1, (s.claims || []).length),
    reason: locked ? "Ca đã có người nhận nên chỉ đổi được số lượng cần và ghi chú." : "",
  };
}

/**
 * Kiểm tra quyền hủy ca mở (chỉ hủy được khi chưa có người nhận)
 */
export function getCancelRule(s, now = getNow()) {
  const st = statusOf(s, now);
  if (st === "cancelled") return { allowed: false, reason: `Không thể hủy. ${WHY_NOT_OPEN.cancelled}` };
  if ((s.claims || []).length > 0) return { allowed: false, reason: "Không thể hủy. Ca đã có nhân viên nhận, chỉ hủy được khi chưa có người nhận." };
  if (st === "closed") return { allowed: false, reason: `Không thể hủy. ${WHY_NOT_OPEN.closed}` };
  return { allowed: true };
}

/**
 * Kiểm tra tính hợp lệ của dữ liệu khi tạo mới hoặc cập nhật ca mở
 */
export function validateOpenShift(p, shifts, now = getNow()) {
  const self = shifts.find((s) => s.id === p.id);
  const needed = Number(p.needed);
  const bonus = p.bonus === "" || p.bonus == null ? 0 : Number(p.bonus);

  if (!p.date) return "Vui lòng chọn ngày trực.";
  if (!p.shiftCode) return "Vui lòng chọn ca.";
  if (!ROLES.includes(p.role)) return "Vui lòng chọn Role_Tag.";
  if (!Number.isInteger(needed) || needed < 1 || needed > MAX_NEEDED) return `Số lượng cần phải từ 1 đến ${MAX_NEEDED}.`;
  if (!Number.isInteger(bonus) || bonus < 0) return "Tiền thưởng khuyến khích phải là số nguyên không âm.";
  if (String(p.note ?? "").length > MAX_NOTE) return `Ghi chú tối đa ${MAX_NOTE} ký tự.`;

  const moved = !self || self.date !== p.date || self.shiftCode !== p.shiftCode;
  if (moved && startOf(p) <= now) return "Ca này đã bắt đầu hoặc đã qua, không thể mở.";

  const claimed = self ? (self.claims || []).length : 0;
  if (needed < claimed) return `Đã có ${claimed} người nhận ca nên số lượng cần không được nhỏ hơn ${claimed}.`;

  const dup = shifts.find((s) => s.id !== p.id && !s.cancelled && s.date === p.date && s.shiftCode === p.shiftCode && s.role === p.role);
  if (dup) return `Đã có ca trực mở ${p.role} – ${p.shiftName} ngày ${fmtDate(p.date)}. Hãy sửa số lượng của ca đó thay vì tạo mới.`;
  return "";
}

/**
 * Kiểm tra điều kiện khi nhân viên bấm nhận ca trực mở
 */
export function validateClaim(shift, employee, shifts, official = [], now = getNow()) {
  if (employee.status === "Nghỉ việc") return "Nhân viên đã nghỉ việc, không thể nhận ca.";
  const st = statusOf(shift, now);
  if (st === "filled") return "Ca này đã có người nhận.";
  if (st === "closed") return "Ca này đã quá giờ bắt đầu, không còn nhận ca.";
  if (st === "cancelled") return "Ca này đã bị hủy.";
  if (isClaimedBy(shift, employee.employeeId)) return "Bạn đã nhận ca này rồi.";
  if (!employee.roleTags?.includes(shift.role)) return `Ca này yêu cầu Role_Tag ${shift.role}, bạn chưa có Role_Tag phù hợp.`;

  const clash = shifts.find((o) => o.id !== shift.id && !o.cancelled && isClaimedBy(o, employee.employeeId) && overlaps(o, shift));
  if (clash) return `Bạn đã nhận ca ${clash.shiftName} cùng ngày, trùng giờ với ca này.`;
  const fixed = official.find((o) => overlaps(o, shift));
  if (fixed) return `Trùng giờ với ca đã xếp trong lịch làm việc (${fixed.startTime} – ${fixed.endTime}).`;
  return "";
}

/**
 * Kiểm tra ca mở có đủ điều kiện để hiển thị cho nhân viên nhận hay không
 */
export const isEligible = (shift, employee, shifts, official = [], now = getNow()) =>
  validateClaim(shift, employee, shifts, official, now) === "";
