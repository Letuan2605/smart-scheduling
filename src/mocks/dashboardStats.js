// Dữ liệu cho US24 - Dashboard quản lý.
// Không gõ số tay: mọi số liệu đều tính từ danh sách ca trong mocks/workHours.js,
// nên khớp 100% với màn Tổng hợp giờ làm (US13) và đúng kỳ hiện tại.
// Tiền lương lấy từ mocks/payroll.js (payrollTotal) nên "Chi phí lương" luôn bằng Bảng lương (US23).
import {
  GRACE_MIN, // eslint-disable-line no-unused-vars
  SHIFT_NAMES,
  WEEKLY_PATTERN,
  addDays,
  listShifts,
  mockEmployees,
  mondayOf,
  resolvePeriod,
  startOfDay,
  toISO,
  toVN,
} from "./workHours";
import { payrollTotal } from "./payroll";

// Nhu cầu nhân sự (US09): [thứ (0 = T2), ca, Role_Tag, số lượng tối thiểu]
const REQUIREMENTS = [
  [0, "Sáng", "Shift_Leader", 1], [0, "Chiều", "Barista", 1], [0, "Tối", "Barista", 1],
  [1, "Sáng", "Cashier", 1], [1, "Chiều", "Barista", 1], [1, "Tối", "Shift_Leader", 1],
  [2, "Sáng", "Cashier", 1], [2, "Chiều", "Cashier", 1], [2, "Tối", "Barista", 1],
  [3, "Sáng", "Shift_Leader", 1], [3, "Chiều", "Cashier", 1], [3, "Tối", "Barista", 1],
  [4, "Sáng", "Barista", 1], [4, "Chiều", "Barista", 1], [4, "Chiều", "Cashier", 1], [4, "Tối", "Cashier", 1],
  [5, "Sáng", "Barista", 1], [5, "Sáng", "Cashier", 1], [5, "Chiều", "Barista", 1], [5, "Tối", "Shift_Leader", 1],
  [6, "Sáng", "Shift_Leader", 1], [6, "Sáng", "Cashier", 1], [6, "Chiều", "Barista", 1], [6, "Tối", "Cashier", 1],
].map(([day, shift, roleTag, count]) => ({ day, shift, roleTag, count }));
// (T3 Chiều - Barista và T6 Tối - Cashier chưa có ai được xếp -> 2 ca thiếu người để demo)

// Số yêu cầu đang chờ duyệt (thuộc module Nghỉ / Đổi ca) - dữ liệu giả cho khung "Cần xử lý"
const PENDING = { leave: 2, exchange: 1 };

const hoursOf = (min) => Math.round(min / 6) / 10;
const pct = (a, b) => (b === 0 ? 0 : Math.round((a / b) * 1000) / 10);
const dayIndex = (d) => (d.getDay() + 6) % 7;

// Số nhân viên được xếp vào (thứ, ca, Role_Tag) theo lịch cố định
function assignedCount(day, shift, roleTag) {
  return mockEmployees.filter((e) => e.roleTag === roleTag && WEEKLY_PATTERN[e.id]?.[day] === shift).length;
}

// Lấp đầy ca: duyệt các ngày trong kỳ (đến hết hôm nay), đối chiếu nhu cầu với số người được xếp
function fillStats(range, roleTag, shiftName) {
  const today = startOfDay(new Date());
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
  const today = startOfDay(new Date());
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
  return mockEmployees
    .filter((e) => roleTag === "all" || e.roleTag === roleTag)
    .map((e) => ({
      employee: e.name,
      shifts: Array.from({ length: 7 }, (_, i) => {
        const s = WEEKLY_PATTERN[e.id]?.[i] ?? null;
        return s && (shiftName === "all" || s === shiftName) ? s : null;
      }),
    }));
}

// params: { period: "week"|"month"|"range", from, to, roleTag, shiftName }
export function buildDashboard({ period = "week", from = "", to = "", roleTag = "all", shiftName = "all" } = {}) {
  const range = resolvePeriod({ period, from, to });
  const shifts = listShifts({ period, from, to, roleTag, shiftName });
  const total = shifts.length;
  const monday = mondayOf(startOfDay(new Date()));

  // Chi phí lương: cùng công thức với Bảng lương (giờ thực tế × lương giờ × hệ số ca + thưởng Open Shift)
  const payrollCost = payrollTotal(shifts);
  const lateCount = shifts.filter((s) => s.isLate).length;
  const absentCount = shifts.filter((s) => s.absent).length;

  const fill = fillStats(range, roleTag, shiftName);
  const fillRequired = Object.values(fill).reduce((a, v) => a + v.required, 0);
  const fillFilled = Object.values(fill).reduce((a, v) => a + v.filled, 0);

  // Giờ theo lịch so với giờ thực tế - theo nhân viên
  const hoursPerEmployee = mockEmployees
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

  // Chi phí lương theo kỳ: kỳ ngắn (<= 14 ngày) chia theo ngày, kỳ dài chia theo tuần.
  // Tiền làm tròn theo từng ca nên cộng các cột lại luôn đúng bằng "Chi phí lương" ở thẻ trên.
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
  ];

  const fillByShift = SHIFT_NAMES.filter((n) => shiftName === "all" || n === shiftName).map((n) => ({
    shift: n,
    rate: pct(fill[n].filled, fill[n].required),
    required: fill[n].required,
    filled: fill[n].filled,
  }));

  const understaffed = upcomingUnderstaffed(roleTag, shiftName);

  return {
    periodLabel: range.label,
    weekLabel: `${toVN(toISO(monday))} – ${toVN(toISO(addDays(monday, 6)))}`,
    empty: total === 0,
    cards: {
      totalShifts: total,
      // cộng từ giờ đã làm tròn của từng nhân viên - giống dòng "Tổng cộng" ở màn Tổng hợp giờ làm (US13)
      scheduledHours: sumHours("scheduled"),
      actualHours: sumHours("actual"),
      payrollCost,
      lateCount,
      lateRate: pct(lateCount, total),
      absentCount,
      absentRate: pct(absentCount, total),
      fillRate: pct(fillFilled, fillRequired),
      fillFilled,
      fillRequired,
    },
    hoursPerEmployee,
    costPerBucket,
    attendance,
    fillByShift,
    schedule: weekSchedule(roleTag, shiftName),
    todo: { pendingLeave: PENDING.leave, pendingExchange: PENDING.exchange, understaffed: understaffed.length },
    understaffed,
  };
}