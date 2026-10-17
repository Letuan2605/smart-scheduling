import { getSavedShiftConfig } from "./shiftConfigMock";

export const mockEmployees = [
  { id: "NV001", name: "Nguyễn Văn An", roleTag: "Shift_Leader" },
  { id: "NV002", name: "Trần Thị Bích", roleTag: "Barista" },
  { id: "NV003", name: "Lê Minh Cường", roleTag: "Cashier" },
  { id: "NV004", name: "Phạm Thị Dung", roleTag: "Barista" },
  { id: "NV005", name: "Hoàng Văn Nam", roleTag: "Cashier" },
];

export const mockRoleTags = ["Shift_Leader", "Barista", "Cashier"];

// ---------- tiện ích ngày giờ ----------
export const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toVN = (iso) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
export const toMin = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};
export const fmtMin = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
const hoursOf = (min) => Math.round(min / 6) / 10; // phút -> giờ, làm tròn 1 số lẻ

// ---------- cấu hình ca (đồng bộ với Danh mục ca: Sáng 06:00-12:00, Chiều 12:00-17:00, Tối 17:00-22:00) ----------
export const SHIFT_DEFS = {
  "Sáng": { start: "06:00", end: "12:00", night: false },
  "Chiều": { start: "12:00", end: "17:00", night: false },
  "Tối": { start: "17:00", end: "22:00", night: true },
};
export const SHIFT_NAMES = Object.keys(SHIFT_DEFS);

// Đọc cài đặt động từ Cấu hình chung và Danh mục ca (hoặc fallback mặc định)
export function getLiveSettings() {
  const cfg = getSavedShiftConfig() ?? {};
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

  // Đọc hệ số từng ca từ Danh mục ca (nếu có cấu hình)
  const shiftMultipliers = new Map(
    (cfg.shifts || []).map((s) => [s.name, Number(s.multiplier) || (s.name === "Tối" ? 1.2 : 1.0)])
  );

  return { graceMin, holidayMap, shiftMultipliers };
}

// Giữ lại hằng số mặc định cho các module khác tương thích
export const GRACE_MIN = 5;

// Lịch cố định theo thứ trong tuần (0 = Thứ 2 ... 6 = Chủ nhật)
export const WEEKLY_PATTERN = {
  NV001: { 0: "Sáng", 1: "Tối", 3: "Sáng", 5: "Tối", 6: "Sáng" },
  NV002: { 0: "Chiều", 2: "Tối", 4: "Chiều", 5: "Sáng", 6: "Chiều" },
  NV003: { 1: "Sáng", 2: "Sáng", 4: "Chiều", 6: "Tối" },
  NV004: { 0: "Tối", 3: "Tối", 4: "Sáng", 5: "Chiều" },
  NV005: { 2: "Chiều", 3: "Chiều", 5: "Sáng", 6: "Sáng" },
};

export function startOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
export function mondayOf(d) {
  const x = startOfDay(d);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
  return x;
}
export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

// ---------- dữ liệu thô: giờ check-in / check-out của các ca trong 6 tuần gần nhất ----------
function buildBaseShifts() {
  const today = startOfDay(new Date());
  const first = addDays(mondayOf(today), -35);
  const list = [];
  mockEmployees.forEach((emp, ei) => {
    const pattern = WEEKLY_PATTERN[emp.id] ?? {};
    for (let n = 0; n <= 41; n++) {
      const day = addDays(first, n);
      if (day > today) break;
      const shiftName = pattern[(day.getDay() + 6) % 7];
      if (!shiftName) continue;
      const def = SHIFT_DEFS[shiftName];
      const iso = toISO(day);
      const seed = ei * 7 + n;
      const late = [0, 0, 2, 0, 5, 0, 12, 0][seed % 8]; // phút đi trễ
      const early = [0, 0, 0, 3, 0, 0, 0, 25][(seed + 3) % 8]; // phút về sớm
      const extra = [0, 5, 0, 0, 10, 0, 0, 0][(seed + 5) % 8]; // phút ở lại thêm
      const absent = seed % 17 === 4; // không check-in
      const missing = !absent && seed % 13 === 5; // có check-in nhưng quên check-out
      const sMin = toMin(def.start);
      const eMin = toMin(def.end);
      list.push({
        id: `${emp.id}_${iso}`,
        employeeId: emp.id,
        iso,
        shiftName,
        sMin,
        eMin,
        def,
        checkInMin: absent ? null : sMin + late,
        checkOutMin: absent || missing ? null : eMin - early + extra,
      });
    }
  });
  return list;
}

const BASE = buildBaseShifts();
const ADJUSTMENTS = new Map(); // id -> { checkInMin, checkOutMin } (giờ do Manager điều chỉnh)
const HISTORY = new Map(); // id -> danh sách các lần điều chỉnh

// Tính các trường dẫn xuất từ giờ thô (áp dụng điều chỉnh + cấu hình chung động)
function derive(b) {
  const { graceMin, holidayMap, shiftMultipliers } = getLiveSettings();
  const adj = ADJUSTMENTS.get(b.id);
  const inMin = adj ? adj.checkInMin : b.checkInMin;
  const outMin = adj ? adj.checkOutMin : b.checkOutMin;
  const absent = inMin == null;
  const missing = !absent && outMin == null;
  const lateMin = absent ? 0 : Math.max(0, inMin - b.sMin);
  const earlyMin = absent || missing ? 0 : Math.max(0, b.eMin - outMin);
  const isLate = !absent && lateMin > graceMin;
  const isEarly = !absent && !missing && earlyMin > graceMin;
  // Trạng thái (mỗi ca đúng một): Absent > Missing-Checkout > Late > Early-Departure > On-Time
  const status = absent ? "Absent" : missing ? "Missing-Checkout" : isLate ? "Late" : isEarly ? "Early-Departure" : "On-Time";
  // Absent và Missing-Checkout chưa điều chỉnh không được tính giờ làm (US21)
  const actualMin = absent || missing ? 0 : Math.max(0, outMin - inMin);
  const night = b.def.night;

  const isHoliday = holidayMap.has(b.iso);
  const holidayCoefficient = isHoliday ? (holidayMap.get(b.iso) ?? 1.5) : 1.0;
  const shiftMultiplier = shiftMultipliers.get(b.shiftName) ?? (night ? 1.2 : 1.0);
  const coefficient = isHoliday ? Math.max(holidayCoefficient, shiftMultiplier) : shiftMultiplier;

  return {
    id: b.id,
    employeeId: b.employeeId,
    iso: b.iso,
    shiftName: b.shiftName,
    scheduledMin: b.eMin - b.sMin,
    actualMin,
    scheduledText: `${b.def.start} - ${b.def.end}`,
    actualText: absent ? "Vắng mặt" : `${fmtMin(inMin)} - ${missing ? "--:--" : fmtMin(outMin)}`,
    checkInMin: inMin,
    checkOutMin: outMin,
    lateMin,
    earlyMin,
    absent,
    missing,
    isLate,
    isEarly,
    status,
    adjusted: !!adj,
    locked: false,
    isNight: night,
    isHoliday,
    coefficient,
  };
}

export const getCalculatedShifts = () => BASE.map(derive);
export const getShiftById = (id) => getCalculatedShifts().find((s) => s.id === id) ?? null;

const stamp = () => {
  const d = new Date();
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const span = (a, b) => `${a == null ? "—" : fmtMin(a)} - ${b == null ? "—" : fmtMin(b)}`;

// US22 - Ghi điều chỉnh: lưu giờ trước/sau, người sửa, lý do, thời điểm; tính lại toàn bộ số liệu
export function adjustShift(id, { checkIn, checkOut, reason, modifier }) {
  const prev = getShiftById(id);
  if (!prev) throw new Error("Không tìm thấy bản ghi chấm công.");
  const next = { checkInMin: toMin(checkIn), checkOutMin: toMin(checkOut) };
  ADJUSTMENTS.set(id, next);
  const list = HISTORY.get(id) ?? [];
  list.push({
    at: stamp(),
    by: modifier,
    reason,
    before: span(prev.checkInMin, prev.checkOutMin),
    after: span(next.checkInMin, next.checkOutMin),
  });
  HISTORY.set(id, list);
}

export const getShiftHistory = (id) => [...(HISTORY.get(id) ?? [])].reverse();

// ---------- kỳ xem ----------
// period: "week" | "month" | "range"
export function resolvePeriod({ period, from, to }) {
  const today = startOfDay(new Date());
  if (period === "month") {
    const a = new Date(today.getFullYear(), today.getMonth(), 1);
    const b = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    return { from: toISO(a), to: toISO(b), label: `Tháng ${pad(a.getMonth() + 1)}/${a.getFullYear()}` };
  }
  if (period === "range") {
    if (!from || !to) return { from: "", to: "", label: "Chưa chọn khoảng ngày" };
    return { from, to, label: from === to ? toVN(from) : `${toVN(from)} – ${toVN(to)}` };
  }
  const a = mondayOf(today);
  const b = addDays(a, 6);
  return { from: toISO(a), to: toISO(b), label: `Tuần ${toVN(toISO(a))} – ${toVN(toISO(b))}` };
}

function shiftsIn(range, employeeId) {
  if (!range.from || !range.to) return [];
  return getCalculatedShifts().filter((s) => s.employeeId === employeeId && s.iso >= range.from && s.iso <= range.to);
}

// Bảng tổng hợp (US13) - lọc theo kỳ, nhân viên, Role_Tag
export function buildSummary({ period, from, to, employeeId = "all", roleTag = "all" }) {
  const range = resolvePeriod({ period, from, to });
  const rows = mockEmployees
    .filter((e) => (employeeId === "all" || e.id === employeeId) && (roleTag === "all" || e.roleTag === roleTag))
    .map((e) => {
      const list = shiftsIn(range, e.id);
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

export function buildDetail(employeeId, { period, from, to }) {
  const range = resolvePeriod({ period, from, to });
  return shiftsIn(range, employeeId).map((s) => ({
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

// Danh sách ca thô (đã lọc) - dùng cho Dashboard và Đối soát chấm công
// params: { period, from, to, employeeId = "all", roleTag = "all", shiftName = "all" }
export function listShifts({ period, from, to, employeeId = "all", roleTag = "all", shiftName = "all" }) {
  const range = resolvePeriod({ period, from, to });
  if (!range.from || !range.to) return [];
  const roleOf = Object.fromEntries(mockEmployees.map((e) => [e.id, e.roleTag]));
  return getCalculatedShifts().filter(
    (s) =>
      s.iso >= range.from &&
      s.iso <= range.to &&
      (employeeId === "all" || s.employeeId === employeeId) &&
      (roleTag === "all" || roleOf[s.employeeId] === roleTag) &&
      (shiftName === "all" || s.shiftName === shiftName)
  );
}