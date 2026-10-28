// =============================================================================
// File: src/services/scheduleService.js
// Tầng: Dịch vụ dữ liệu (Service / Schedule)
// Nghiệp vụ: Tạo lịch tự động, công bố lịch (Manager - US11, US12) & Xem lịch cá nhân (Staff - US13)
// =============================================================================

import httpClient from "./httpClient.js";
import {
  employeeRoster,
  getEmployeeById,
  getWeekDays,
  getCurrentWeekLabel,
  initialDays,
  initialShiftDemands,
  initialConstraints,
  DAILY_SHIFT_REQUIREMENTS,
  generateInitialSchedules,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
} from "../mocks/scheduleMock.js";
import {
  WEEKLY_PATTERN,
  mondayOf,
  addDays,
  toISO,
  toVN,
  startOfDay,
} from "../mocks/workHoursMock.js";
import { subscribe as dbSubscribe, getNow, getShiftConfig, loadDb } from "../mocks/db.js";

export {
  employeeRoster,
  getEmployeeById,
  getWeekDays,
  getCurrentWeekLabel,
  initialDays,
  initialShiftDemands,
  initialConstraints,
  DAILY_SHIFT_REQUIREMENTS,
  generateInitialSchedules,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getShiftInfo,
  roleBadgeClass,
  mergeConfigConstraints,
  mergeConfigShifts,
  WEEK_LABEL,
  WEEKLY_PATTERN,
  mondayOf,
  addDays,
  toISO,
  toVN,
  getNow,
};

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";
const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

/** Lấy toàn bộ dữ liệu bảng lịch làm việc tuần (Manager) */
export async function getScheduleBoard(weekKey) {
  await delay(150);
  const schedules = getSavedSchedules();
  return {
    weekKey: weekKey || WEEK_LABEL,
    schedules,
    employees: employeeRoster,
    days: initialDays,
    demands: initialShiftDemands,
    constraints: initialConstraints,
  };
}

/** Lưu bản nháp lịch làm việc tuần */
export async function saveScheduleDraft(schedules) {
  await delay(150);
  saveSchedules(schedules);
  return { ok: true, schedules };
}

/** Công bố lịch làm việc chính thức (Official) */
export async function publishSchedule(schedules) {
  await delay(200);
  confirmSchedule(schedules);
  return { ok: true, status: "OFFICIAL", schedules };
}

/** Lắng nghe thay đổi dữ liệu lịch làm việc để tự động cập nhật UI */
export const subscribeSchedule = (listener) => dbSubscribe(listener);

// ---------- API cho nhân viên / hệ thống chung ----------
export const generateSchedule = (data) =>
  httpClient.post("/schedule/generate", data).then((r) => r.data);
export const getSchedule = (params) =>
  httpClient.get("/schedule", { params }).then((r) => r.data);
export const updateShift = (id, data) =>
  httpClient.put(`/schedule/shifts/${id}`, data).then((r) => r.data);
export const applySchedule = (data) =>
  httpClient.post("/schedule/apply", data).then((r) => r.data);

function calcHours(start, end) {
  const [sh, sm] = (start || "00:00").split(":").map(Number);
  const [eh, em] = (end || "00:00").split(":").map(Number);
  return Math.round((((eh * 60 + em) - (sh * 60 + sm)) / 60) * 10) / 10;
}

function getShiftTimingStatus(shiftDateIso, start, end, now) {
  const [y, m, d] = shiftDateIso.split("-").map(Number);
  const [sh, sm] = (start || "00:00").split(":").map(Number);
  const [eh, em] = (end || "00:00").split(":").map(Number);
  const startDt = new Date(y, m - 1, d, sh, sm);
  const endDt = new Date(y, m - 1, d, eh, em);
  if (now > endDt) return "completed";
  if (now >= startDt && now <= endDt) return "ongoing";
  return "upcoming";
}

/**
 * Chuyển đổi một ca làm việc thành định dạng Event chuẩn của FullCalendar
 */
export function shiftToCalendarEvent(shift) {
  const [sh, sm] = (shift.startTime || "06:00").split(":");
  const [eh, em] = (shift.endTime || "12:00").split(":");
  const start = `${shift.date}T${sh.padStart(2, "0")}:${sm.padStart(2, "0")}:00`;
  const end = `${shift.date}T${eh.padStart(2, "0")}:${em.padStart(2, "0")}:00`;

  const colorMap = {
    morning: "#3F62C4",
    afternoon: "#D97706",
    evening: "#6366F1",
  };
  const color = colorMap[shift.shiftCode] || "#3F62C4";

  return {
    id: shift.id,
    title: `Ca ${shift.shiftName} • ${shift.roleTag || shift.role || "Nhân viên"}`,
    start,
    end,
    backgroundColor: color,
    borderColor: color,
    textColor: "#FFFFFF",
    extendedProps: {
      ...shift,
      isLeave: false,
    },
  };
}

/**
 * Chuyển đổi một đơn nghỉ phép đã duyệt thành Event cả ngày của FullCalendar
 */
export function leaveToCalendarEvent(leave) {
  return {
    id: `leave_${leave.id}`,
    title: `Nghỉ phép (Đã duyệt: ${leave.shiftName || "Cả ngày"})`,
    start: leave.isoDate,
    allDay: true,
    backgroundColor: "#FEE2E2",
    borderColor: "#FCA5A5",
    textColor: "#991B1B",
    extendedProps: {
      isLeave: true,
      ...leave,
    },
  };
}

/**
 * Lấy lịch làm việc của nhân viên đăng nhập (US13 - Staff)
 * Quy tắc US13 & US03: Staff CHỈ xem ca của chính mình, chỉ lịch Official.
 * Không trả cả quán rồi lọc ở giao diện. Gọi dữ liệu nhân viên khác thì bị từ chối ("Không đủ quyền").
 */
export async function getMySchedule({ week_start, employeeId, currentUserId } = {}) {
  // Kiểm tra quyền truy cập bảo mật
  if (
    currentUserId &&
    currentUserId !== employeeId &&
    !String(currentUserId).startsWith("QL") &&
    currentUserId !== "manager"
  ) {
    throw new Error("Không đủ quyền truy cập lịch của nhân viên khác.");
  }

  if (!USE_MOCK) {
    return httpClient
      .get("/me/schedule", { params: { week_start, employeeId } })
      .then((r) => r.data);
  }

  const db = loadDb();
  const now = getNow();
  const todayIso = toISO(startOfDay(now));
  const currentMonday = mondayOf(startOfDay(now));
  const currentMondayIso = toISO(currentMonday);

  let targetMondayIso = week_start;
  if (!targetMondayIso) {
    targetMondayIso = currentMondayIso;
  }

  const [y, m, d] = targetMondayIso.split("-").map(Number);
  const targetMonday = new Date(y, m - 1, d);

  // Quy tắc công bố:
  // - Tuần hiện tại hoặc quá khứ: mặc định là đã công bố (official)
  // - Tuần tương lai: phụ thuộc cờ isScheduleConfirmed()
  const isFuture = targetMondayIso > currentMondayIso;
  const published = isFuture ? isScheduleConfirmed() : true;

  const schedules = getSavedSchedules();
  const shiftConfig = getShiftConfig();
  const configShifts = shiftConfig?.shifts || [
    { id: "shift_1", name: "Sáng", start: "06:00", end: "12:00" },
    { id: "shift_2", name: "Chiều", start: "12:00", end: "17:00" },
    { id: "shift_3", name: "Tối", start: "17:00", end: "22:00" },
  ];

  const DAY_IDS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const DAY_NAMES = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];

  const days = DAY_IDS.map((id, index) => {
    const curDate = addDays(targetMonday, index);
    const dateIso = toISO(curDate);
    return {
      id,
      dayIndex: index,
      dayName: DAY_NAMES[index],
      iso: dateIso,
      dateIso,
      dateVn: toVN(dateIso).slice(0, 5), // DD/MM
      label: id,
    };
  });

  const sunday = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sunday))}`;
  const weekStartIso = days[0].dateIso;
  const weekEndIso = days[6].dateIso;

  const empMap = new Map((db.employees || []).map((e) => [e.id, e]));

  // Đơn nghỉ phép đã duyệt của chính nhân viên trong tuần
  const approvedLeaves = (db.leaveRequests || []).filter(
    (lr) =>
      lr.status === "approved" &&
      lr.employeeId === employeeId &&
      lr.isoDate >= weekStartIso &&
      lr.isoDate <= weekEndIso
  );

  if (!published) {
    return {
      weekStart: targetMondayIso,
      weekLabel,
      published: false,
      days: days.map((d) => ({ ...d, isToday: d.dateIso === todayIso })),
      shifts: [],
      myShifts: [],
      allCoworkerShifts: [],
      openShifts: [],
      approvedLeaves,
      calendarEvents: approvedLeaves.map(leaveToCalendarEvent),
      stats: {
        totalHours: 0,
        contractHours: 40,
        shiftCount: 0,
        openShiftCount: 0,
        nextShift: null,
        published: false,
      },
      todayShift: null,
      todaySummary: {
        todayDateIso: todayIso,
        todayShift: null,
        todayCoworkers: [],
        onDutyCount: 0,
        totalTodayCount: 0,
      },
    };
  }

  const myShifts = [];

  // Chỉ lấy ca của chính nhân viên đăng nhập
  days.forEach((day) => {
    configShifts.forEach((sDef) => {
      const shiftCode =
        sDef.id === "shift_1" || sDef.name === "Sáng"
          ? "morning"
          : sDef.id === "shift_2" || sDef.name === "Chiều"
            ? "afternoon"
            : "evening";
      const key = `${shiftCode}_${day.id}`;
      const slot = schedules[key];

      if (slot && Array.isArray(slot.assigned)) {
        const found = slot.assigned.find((emp) => {
          const empId = typeof emp === "string" ? emp : emp.id;
          return empId === employeeId;
        });

        if (found) {
          const myEmpRecord = empMap.get(employeeId) || (typeof found === "object" ? found : {});
          const myTimingStatus = getShiftTimingStatus(
            day.dateIso,
            sDef.start || "06:00",
            sDef.end || "12:00",
            now
          );

          myShifts.push({
            id: key,
            key,
            shiftCode,
            shiftName: sDef.name,
            startTime: sDef.start || sDef.startTime || "06:00",
            endTime: sDef.end || sDef.endTime || "12:00",
            duration: calcHours(sDef.start || "06:00", sDef.end || "12:00"),
            dayId: day.id,
            dayName: day.dayName,
            date: day.dateIso,
            dateVn: day.dateVn,
            role: myEmpRecord.role || "Nhân viên",
            roleTag:
              typeof found === "object"
                ? found.roleTag || found.role
                : myEmpRecord.roleTag || "Nhân viên",
            status: myTimingStatus,
            coworkers: [],
            published: true,
          });
        }
      }
    });
  });

  const enrichedDays = days.map((day) => {
    const dayMyShifts = myShifts.filter((s) => s.date === day.dateIso);
    const dayLeaves = approvedLeaves.filter((l) => l.isoDate === day.dateIso);
    return {
      ...day,
      isToday: day.dateIso === todayIso,
      shiftCount: dayMyShifts.length,
      hasMyShift: dayMyShifts.length > 0,
      hasLeave: dayLeaves.length > 0,
    };
  });

  // Số liệu tổng quan (Stats)
  const totalHours = myShifts.reduce((acc, s) => acc + (s.duration || 0), 0);
  const myEmp = empMap.get(employeeId);
  const contractHours = myEmp?.contract === "Part-time" ? 24 : 40;

  const remainingShifts = myShifts
    .filter((s) => s.status !== "completed")
    .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime));

  let nextShift = null;
  if (remainingShifts.length > 0) {
    const next = remainingShifts[0];
    const isTodayShift = next.date === todayIso;
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const tomorrowIso = toISO(tomorrow);
    const isTomorrowShift = next.date === tomorrowIso;

    const timeLabel = isTodayShift
      ? `Hôm nay ${next.startTime}`
      : isTomorrowShift
        ? `Ngày mai ${next.startTime}`
        : `${next.dayName} ${next.startTime}`;

    nextShift = {
      label: timeLabel,
      shiftName: `Ca ${next.shiftName}`,
      timeRange: `${next.startTime} - ${next.endTime}`,
      sub: `Ca ${next.shiftName} • ${next.startTime} - ${next.endTime}`,
      dateVn: next.dateVn,
    };
  }

  const stats = {
    totalHours,
    contractHours,
    shiftCount: myShifts.length,
    openShiftCount: 0,
    nextShift,
    published,
  };

  const todayShift = myShifts.find((s) => s.date === todayIso) || null;

  // Chuyển toàn bộ ca và đơn nghỉ sang Event FullCalendar
  const calendarEvents = [
    ...myShifts.map(shiftToCalendarEvent),
    ...approvedLeaves.map(leaveToCalendarEvent),
  ];

  return {
    weekStart: targetMondayIso,
    weekLabel,
    published,
    days: enrichedDays,
    shifts: myShifts,
    myShifts,
    calendarEvents,
    approvedLeaves,
    stats,
    todayShift,
    todaySummary: {
      todayDateIso: todayIso,
      todayShift,
      todayCoworkers: [],
      onDutyCount: 0,
      totalTodayCount: 0,
    },
  };
}
