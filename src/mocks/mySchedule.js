// MOCK-ONLY: xóa khi có backend.
import { getNow } from "./dateUtils.js";

const ADDITIONS_KEY = "smart-scheduling.mock-schedule-additions";

function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getMonday(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  return monday;
}

function shiftDate(weekStart, offset) {
  const date = new Date(`${weekStart}T00:00:00`);
  date.setDate(date.getDate() + offset);
  return toIsoDate(date);
}

function readUser() {
  try {
    if (typeof sessionStorage !== "undefined") {
      const s = sessionStorage.getItem("user");
      if (s) return JSON.parse(s);
    }
    return JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return null;
  }
}

function readAdditions() {
  try {
    return JSON.parse(localStorage.getItem(ADDITIONS_KEY) || "[]");
  } catch {
    return [];
  }
}

function getSampleCurrentWeek(weekStart) {
  const definitions = [
    { id: "sample-mon-morning", day: 0, name: "Sáng", start: "06:00", end: "12:00", role: "Phục vụ" },
    { id: "sample-tue-evening", day: 1, name: "Tối", start: "17:00", end: "22:00", role: "Phục vụ" },
    { id: "sample-wed-morning", day: 2, name: "Sáng", start: "06:00", end: "12:00", role: "Phục vụ" },
    { id: "sample-fri-afternoon", day: 4, name: "Chiều", start: "12:00", end: "17:00", role: "Pha chế" },
    { id: "sample-sat-evening", day: 5, name: "Tối", start: "17:00", end: "22:00", role: "Phục vụ", status: "pending_exchange" },
    { id: "sample-sun-morning", day: 6, name: "Sáng", start: "06:00", end: "12:00", role: "Phục vụ", status: "pending_leave" },
  ];

  return definitions.map((shift) => ({
    id: shift.id,
    date: shiftDate(weekStart, shift.day),
    shift_name: shift.name,
    start_time: shift.start,
    end_time: shift.end,
    role_tag: shift.role,
    status: shift.status ?? "official",
    is_official: true,
  }));
}

function getSampleNextWeek(weekStart) {
  const definitions = [
    { id: "sample-next-tue-afternoon", day: 1, name: "Chiều", start: "12:00", end: "17:00", role: "Phục vụ" },
    { id: "sample-next-thu-morning", day: 3, name: "Sáng", start: "06:00", end: "12:00", role: "Phục vụ" },
    { id: "sample-next-sat-evening", day: 5, name: "Tối", start: "17:00", end: "22:00", role: "Phục vụ" },
  ];

  return definitions.map((shift) => ({
    id: shift.id,
    date: shiftDate(weekStart, shift.day),
    shift_name: shift.name,
    start_time: shift.start,
    end_time: shift.end,
    role_tag: shift.role,
    status: "official",
    is_official: true,
  }));
}

export function addMockAcceptedShift(shift) {
  const user = readUser();
  const additions = readAdditions();
  const exists = additions.some(
    (item) => String(item.source_open_shift_id) === String(shift.id) && item.employee_email === user?.email,
  );
  if (exists) return;

  additions.push({
    ...shift,
    id: `open-shift-${shift.id}-${user?.id ?? "staff"}`,
    source_open_shift_id: shift.id,
    employee_id: user?.id,
    employee_email: user?.email,
    is_official: true,
    status: "upcoming",
  });
  localStorage.setItem(ADDITIONS_KEY, JSON.stringify(additions));
}

export function getMockMySchedule(params = {}) {
  const user = readUser();
  const currentWeek = toIsoDate(getMonday(getNow()));
  const weekStart = params.week_start ?? currentWeek;
  const previousWeek = shiftDate(currentWeek, -7);
  const nextWeek = shiftDate(currentWeek, 7);
  const additions = readAdditions().filter((shift) => {
    const sameUser = shift.employee_email
      ? shift.employee_email === user?.email
      : String(shift.employee_id) === String(user?.id);
    return sameUser && String(shift.date).slice(0, 10) >= weekStart && String(shift.date).slice(0, 10) < shiftDate(weekStart, 7);
  });

  if (weekStart === currentWeek || weekStart === previousWeek || weekStart === nextWeek || additions.length > 0) {
    const sampleShifts = weekStart === currentWeek
      ? getSampleCurrentWeek(weekStart)
      : weekStart === nextWeek
        ? getSampleNextWeek(weekStart)
        : [];
    const shifts = [...sampleShifts];
    additions.forEach((addition) => {
      const duplicate = shifts.some(
        (shift) => shift.date === addition.date && shift.start_time === addition.start_time && shift.role_tag === addition.role_tag,
      );
      if (!duplicate) shifts.push(addition);
    });

    return {
      week_start: weekStart,
      official_published: true,
      published_at: `${weekStart}T08:00:00`,
      shifts,
    };
  }

  return { week_start: weekStart, official_published: false, published_at: null, shifts: [] };
}

