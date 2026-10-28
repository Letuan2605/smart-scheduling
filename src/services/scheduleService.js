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
  addDays,
  toISO,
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

function initials(name = "") {
  if (!name || typeof name !== "string") return "NV";
  const clean = name.replace(/\([^)]*\)/g, "").trim();
  const words = clean.split(/\s+/).filter((w) => /[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/.test(w));
  if (words.length === 0) return "NV";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  const first = words[0].match(/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/)?.[0] || "";
  const last = words[words.length - 1].match(/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/)?.[0] || "";
  return (first + last).toUpperCase() || "NV";
}

/**
 * Lấy lịch làm việc của nhân viên đăng nhập (US13 - Staff)
 * Chỉ hiển thị lịch đã ban hành (tuần quá khứ / tuần hiện tại, hoặc tuần tương lai đã công bố).
 */
export async function getMySchedule({ week_start, employeeId } = {}) {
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

  // Ca trực mở trong tuần
  const weekOpenShifts = (db.openShifts || []).filter(
    (os) => !os.cancelled && os.date >= weekStartIso && os.date <= weekEndIso
  );

  // Đơn nghỉ phép đã duyệt trong tuần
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
      openShifts: weekOpenShifts,
      approvedLeaves,
      stats: {
        totalHours: 0,
        contractHours: 40,
        shiftCount: 0,
        openShiftCount: weekOpenShifts.length,
        nextShift: null,
        published: false,
      },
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
  const allCoworkerShifts = [];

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

        const coworkers = slot.assigned
          .filter((emp) => (typeof emp === "string" ? emp : emp.id) !== employeeId)
          .map((emp) => {
            const empId = typeof emp === "string" ? emp : emp.id;
            const empRecord = empMap.get(empId) || (typeof emp === "object" ? emp : {});
            return {
              id: empId,
              name: empRecord.name || empId,
              role: empRecord.role || "Nhân viên",
              roleTag: empRecord.roleTag || empRecord.role || "Nhân viên",
              initials: initials(empRecord.name || empId),
            };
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
            coworkers,
            published: true,
          });
        }

        // Dành cho chế độ Cả quán
        slot.assigned.forEach((emp) => {
          const empId = typeof emp === "string" ? emp : emp.id;
          if (empId !== employeeId) {
            const empRecord = empMap.get(empId) || (typeof emp === "object" ? emp : {});
            allCoworkerShifts.push({
              id: `${key}_${empId}`,
              slotKey: key,
              shiftCode,
              shiftName: sDef.name,
              startTime: sDef.start || "06:00",
              endTime: sDef.end || "12:00",
              dayId: day.id,
              dayName: day.dayName,
              date: day.dateIso,
              dateVn: day.dateVn,
              employeeId: empId,
              employeeName: empRecord.name || empId,
              role: empRecord.role || "Nhân viên",
              roleTag: empRecord.roleTag || empRecord.role || "Nhân viên",
              initials: initials(empRecord.name || empId),
            });
          }
        });
      }
    });
  });

  const enrichedDays = days.map((day) => {
    const dayMyShifts = myShifts.filter((s) => s.date === day.dateIso);
    const dayOpenShifts = weekOpenShifts.filter((os) => os.date === day.dateIso);
    const dayLeaves = approvedLeaves.filter((l) => l.isoDate === day.dateIso);
    const neededSlots = dayOpenShifts.reduce(
      (sum, os) => sum + (os.needed || os.slotsNeeded || 1),
      0
    );
    return {
      ...day,
      isToday: day.dateIso === todayIso,
      shiftCount: dayMyShifts.length,
      hasMyShift: dayMyShifts.length > 0,
      openShiftCount: dayOpenShifts.length,
      neededCount: neededSlots,
      hasOpenShift: dayOpenShifts.length > 0,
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
    openShiftCount: weekOpenShifts.length,
    nextShift,
    published,
  };

  // Tóm tắt ngày hôm nay (Today Summary)
  const dayIndex = (now.getDay() + 6) % 7;
  const todayKey = DAY_IDS[dayIndex];
  const todayCoworkers = [];

  configShifts.forEach((sDef) => {
    const shiftCode =
      sDef.id === "shift_1" || sDef.name === "Sáng"
        ? "morning"
        : sDef.id === "shift_2" || sDef.name === "Chiều"
          ? "afternoon"
          : "evening";
    const slot = schedules[`${shiftCode}_${todayKey}`];
    if (slot && Array.isArray(slot.assigned)) {
      slot.assigned.forEach((emp) => {
        const empId = typeof emp === "string" ? emp : emp.id;
        const empRecord = empMap.get(empId) || (typeof emp === "object" ? emp : {});
        const timingStatus = getShiftTimingStatus(
          todayIso,
          sDef.start || "06:00",
          sDef.end || "12:00",
          now
        );
        const coworkerStatus =
          timingStatus === "ongoing"
            ? "on_duty"
            : timingStatus === "completed"
              ? "completed"
              : "not_arrived";

        todayCoworkers.push({
          id: empId,
          name: empRecord.name || empId,
          role: empRecord.role || "Nhân viên",
          roleTag: empRecord.roleTag || empRecord.role || "Nhân viên",
          initials: initials(empRecord.name || empId),
          shiftName: `Ca ${sDef.name}`,
          shiftTime: `${sDef.start || "06:00"} - ${sDef.end || "12:00"}`,
          status: coworkerStatus,
          isMe: empId === employeeId,
        });
      });
    }
  });

  const onDutyCount = todayCoworkers.filter((c) => c.status === "on_duty").length;
  const todayShift = myShifts.find((s) => s.date === todayIso) || null;

  const todaySummary = {
    todayDateIso: todayIso,
    todayShift,
    todayCoworkers,
    onDutyCount,
    totalTodayCount: todayCoworkers.length,
  };

  return {
    weekStart: targetMondayIso,
    weekLabel,
    published,
    days: enrichedDays,
    shifts: myShifts,
    myShifts,
    allCoworkerShifts,
    openShifts: weekOpenShifts,
    approvedLeaves,
    stats,
    todaySummary,
  };
}
