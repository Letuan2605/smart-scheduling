// Dữ liệu giả cho US21 (Đối soát chấm công) và US22 (Điều chỉnh chấm công).
// Lấy từ cùng nguồn ca với Tổng hợp giờ làm / Dashboard (mocks/workHours.js).
import {
  adjustShift,
  getShiftById,
  getShiftHistory,
  listShifts,
  mockEmployees,
  resolvePeriod,
  toMin,
  toVN,
  fmtMin,
} from "./workHours";

export const STATUSES = ["On-Time", "Late", "Early-Departure", "Absent", "Missing-Checkout"];

const nameOf = Object.fromEntries(mockEmployees.map((e) => [e.id, e.name]));

// params: { period: "week"|"month"|"range", from, to, employeeId, status }
export function buildAttendance({ period = "week", from = "", to = "", employeeId = "all", roleTag = "all", status = "all" } = {}) {
  const range = resolvePeriod({ period, from, to });
  const base = listShifts({ period, from, to, employeeId, roleTag });

  // Thẻ tổng hợp tính theo kỳ + nhân viên, không phụ thuộc bộ lọc trạng thái
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  base.forEach((s) => {
    counts[s.status] += 1;
  });
  counts.total = base.length;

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
    }));

  return { periodLabel: range.label, from: range.from, to: range.to, counts, rows };
}

// payload: { checkIn: "HH:MM", checkOut: "HH:MM", reason, modifier }
export function adjustRecord(id, { checkIn, checkOut, reason, modifier }) {
  if (!checkIn || !checkOut) throw new Error("Vui lòng nhập đủ giờ check-in và check-out.");
  if (!reason || !reason.trim()) throw new Error("Vui lòng nhập lý do điều chỉnh.");
  if (toMin(checkOut) <= toMin(checkIn)) throw new Error("Giờ check-out phải sau giờ check-in.");
  const rec = getShiftById(id);
  if (!rec) throw new Error("Không tìm thấy bản ghi chấm công.");
  if (rec.locked) throw new Error("Bản ghi thuộc kỳ lương đã chốt, không thể điều chỉnh.");
  adjustShift(id, { checkIn, checkOut, reason: reason.trim(), modifier });
}

export const recordHistory = (id) => getShiftHistory(id);