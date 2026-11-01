/**
 * File: src/mocks/dashboardMock.js
 * Dữ liệu thống kê tổng quan Dashboard mẫu (Static Mock Data)
 */

import { getSavedSchedules, isScheduleConfirmed, getCurrentWeekLabel } from "./scheduleMock.js";
import { mockEmployees } from "./employeeMock.js";
import { getNow, mondayOf, toISO } from "../lib/dateUtils.js";

export function buildDashboard({ from = "2026-10-26", to = "2026-11-01", roleTag = "all", shiftName = "all" } = {}) {
  const cards = {
    totalShifts: 35,
    completedShifts: 25,
    scheduledHours: 175,
    actualHours: 174,
    payrollCost: 7850000,
    lateCount: 2,
    lateRate: 8,
    absentCount: 1,
    absentRate: 4,
    fillRate: 94.3,
    fillFilled: 33,
    fillRequired: 35,
  };

  const now = getNow();
  const currentMonIso = toISO(mondayOf(now));
  const targetMonIso = from ? toISO(mondayOf(new Date(from))) : currentMonIso;
  const isConfirmed = isScheduleConfirmed(targetMonIso);

  const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  let schedule = [];

  if (isConfirmed) {
    const sched = getSavedSchedules(targetMonIso);
    mockEmployees.forEach((emp) => {
      if (roleTag !== "all") {
        const empRoles = emp.roles || [emp.roleTag || emp.role];
        if (!empRoles.includes(roleTag)) return;
      }
      const shifts = dayKeys.map((d) => {
        const isMorning = sched[`morning_${d}`]?.assigned?.some((e) => e.id === emp.id);
        const isAfternoon = sched[`afternoon_${d}`]?.assigned?.some((e) => e.id === emp.id);
        const isEvening = sched[`evening_${d}`]?.assigned?.some((e) => e.id === emp.id);

        if (isMorning && (shiftName === "all" || shiftName === "Sáng")) return "Sáng";
        if (isAfternoon && (shiftName === "all" || shiftName === "Chiều")) return "Chiều";
        if (isEvening && (shiftName === "all" || shiftName === "Tối")) return "Tối";
        return null;
      });

      if (shifts.some(Boolean)) {
        schedule.push({
          employee: emp.name,
          employeeId: emp.id,
          shifts,
        });
      }
    });
  }

  const weekLabel = getCurrentWeekLabel(new Date(targetMonIso));

  const understaffed = [
    {
      id: "UND-001",
      date: "Thứ 3, 27/10/2026",
      shift: "Ca chiều",
      roleTag: "Pha chế",
      required: 2,
      assigned: 1,
      missing: 1,
      resolved: false,
    },
    {
      id: "UND-002",
      date: "Thứ 6, 30/10/2026",
      shift: "Ca tối",
      roleTag: "Thu ngân",
      required: 2,
      assigned: 1,
      missing: 1,
      resolved: false,
    },
  ];

  return {
    weekLabel,
    schedule,
    periodLabel: "Tuần này (26/10 - 01/11/2026)",
    from: from || "2026-10-26",
    to: to || "2026-11-01",
    empty: false,
    cards,
    total: 35,
    completedTotal: 25,
    lateCount: 2,
    absentCount: 1,
    payrollCost: 7850000,
    fillRequired: 35,
    fillFilled: 33,
    hoursPerEmployee: [
      { name: "Nguyễn Văn An", scheduled: 36, actual: 35.5, count: 6 },
      { name: "Trần Thị Bích", scheduled: 30, actual: 30.0, count: 5 },
      { name: "Lê Minh Cường", scheduled: 25, actual: 25.0, count: 5 },
      { name: "Hoàng Văn Nam", scheduled: 32, actual: 31.5, count: 6 },
      { name: "Vũ Minh Thảo", scheduled: 28, actual: 28.0, count: 5 },
      { name: "Đặng Hoàng Yến", scheduled: 24, actual: 24.0, count: 4 },
    ],
    sumHoursScheduled: 175,
    sumHoursActual: 174,
    costPerBucket: [
      { label: "26/10", cost: 1100000 },
      { label: "27/10", cost: 1150000 },
      { label: "28/10", cost: 1200000 },
      { label: "29/10", cost: 1050000 },
      { label: "30/10", cost: 1250000 },
      { label: "31/10", cost: 1100000 },
      { label: "01/11", cost: 1000000 },
    ],
    attendance: [
      { name: "On-Time", value: 22 },
      { name: "Late", value: 2 },
      { name: "Early-Departure", value: 0 },
      { name: "Absent", value: 1 },
      { name: "Missing-Checkout", value: 0 },
      { name: "On-Leave", value: 2 },
      { name: "In-Progress", value: 0 },
      { name: "Upcoming", value: 8 },
    ],
    fillByShift: [
      { shift: "Sáng", required: 14, filled: 14, rate: 100 },
      { shift: "Chiều", required: 14, filled: 13, rate: 93 },
      { shift: "Tối", required: 7, filled: 6, rate: 86 },
    ],
    understaffed,
    todo: {
      pendingLeave: 2,
      pendingExchange: 1,
      understaffed: understaffed.length,
    },
    todos: [
      { id: "TDO-01", type: "leave", title: "2 đơn xin nghỉ phép chờ duyệt", link: "/manager/leave" },
      { id: "TDO-02", type: "exchange", title: "1 yêu cầu đổi ca chờ phê duyệt", link: "/manager/shift-exchange" },
      { id: "TDO-03", type: "openShift", title: "1 ca trực mở chưa có nhân viên nhận", link: "/manager/open-shifts" },
    ],
    suggestions: [
      "Định biên ca Tối Thứ 6 có nguy cơ thiếu 1 Thu ngân, khuyến nghị mở thêm Open Shift.",
      "Tỷ lệ đi làm đúng giờ tuần này đạt 88%, tăng 4% so với tuần trước.",
    ],
  };
}

export default {
  buildDashboard,
};