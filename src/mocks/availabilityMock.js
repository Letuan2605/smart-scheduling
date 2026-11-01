/**
 * File: src/mocks/availabilityMock.js
 * Dữ liệu đăng ký khả năng làm việc mẫu (Static Mock Data)
 */

import { mockEmployees } from "./employeeMock.js";
import { mockShiftConfigs } from "./shiftConfigMock.js";
import { mondayOf, addDays, toISO, toVN, getNow } from "../lib/dateUtils.js";

// Khởi tạo các slot rảnh/bận mẫu cho 7 nhân viên đang làm việc
const defaultSlots = {
  NV001: {
    "0_Sáng": "available", "0_Chiều": "busy", "0_Tối": "available",
    "1_Sáng": "available", "1_Chiều": "available", "1_Tối": "busy",
    "2_Sáng": "busy", "2_Chiều": "available", "2_Tối": "available",
    "3_Sáng": "available", "3_Chiều": "busy", "3_Tối": "available",
    "4_Sáng": "available", "4_Chiều": "available", "4_Tối": "busy",
    "5_Sáng": "busy", "5_Chiều": "available", "5_Tối": "available",
    "6_Sáng": "available", "6_Chiều": "busy", "6_Tối": "busy",
  },
  NV002: {
    "0_Sáng": "available", "0_Chiều": "available", "0_Tối": "busy",
    "1_Sáng": "busy", "1_Chiều": "available", "1_Tối": "available",
    "2_Sáng": "available", "2_Chiều": "busy", "2_Tối": "available",
    "3_Sáng": "available", "3_Chiều": "available", "3_Tối": "busy",
    "4_Sáng": "busy", "4_Chiều": "available", "4_Tối": "available",
    "5_Sáng": "available", "5_Chiều": "busy", "5_Tối": "busy",
    "6_Sáng": "available", "6_Chiều": "available", "6_Tối": "busy",
  },
  NV003: {
    "0_Sáng": "busy", "0_Chiều": "available", "0_Tối": "available",
    "1_Sáng": "available", "1_Chiều": "busy", "1_Tối": "available",
    "2_Sáng": "available", "2_Chiều": "available", "2_Tối": "busy",
    "3_Sáng": "busy", "3_Chiều": "available", "3_Tối": "available",
    "4_Sáng": "available", "4_Chiều": "busy", "4_Tối": "available",
    "5_Sáng": "available", "5_Chiều": "available", "5_Tối": "busy",
    "6_Sáng": "busy", "6_Chiều": "available", "6_Tối": "available",
  },
};

const defaultEmpSlots = (empId) =>
  defaultSlots[empId] || {
    "0_Sáng": "available", "1_Chiều": "available", "2_Tối": "available",
    "3_Sáng": "available", "4_Chiều": "available", "5_Tối": "busy",
  };

const activeEmployeesList = mockEmployees.filter((e) => e.status !== "Nghỉ việc");
const seededWeekRecords = {};
activeEmployeesList.forEach((e) => {
  seededWeekRecords[e.id] = defaultEmpSlots(e.id);
});

// Kho lưu trữ đăng ký khả năng làm việc theo tuần (Single Source of Truth)
// Chỉ có bản ghi đã lưu cho tuần 26/10 và 02/11; các tuần khác trả danh sách rỗng (Chưa đăng ký)
const savedAvailabilityStore = {
  "2026-10-26": { ...seededWeekRecords },
  "2026-11-02": { ...seededWeekRecords },
};

export function getMockWeeklyAvailability(weekMondayIso) {
  const currentMonday = mondayOf(getNow());
  const targetMondayIso = weekMondayIso || toISO(addDays(currentMonday, 7));
  const targetMonday = new Date(targetMondayIso);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(targetMonday, i);
    const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
    const dIso = toISO(d);
    return {
      dayIndex: i,
      dayName: dayNames[i],
      dateIso: dIso,
      dateVn: toVN(dIso).slice(0, 5),
    };
  });

  const activeEmployees = mockEmployees.filter((e) => e.status !== "Nghỉ việc");
  const weekStore = savedAvailabilityStore[targetMondayIso] || {};

  let totalAvailable = 0;
  let totalBusy = 0;
  let registeredCount = 0;

  const employees = activeEmployees.map((emp) => {
    const empSlots = weekStore[emp.id];
    const registered = Boolean(empSlots && Object.keys(empSlots).length > 0);

    if (registered) {
      registeredCount++;
      days.forEach((day) => {
        mockShiftConfigs.forEach((shift) => {
          const val = empSlots[`${day.dayIndex}_${shift.name}`];
          if (val === "available") totalAvailable++;
          else if (val === "busy") totalBusy++;
        });
      });
    }

    return {
      ...emp,
      registered,
      submittedAt: registered ? "2026-10-23T14:30:00Z" : null,
      slots: registered ? empSlots : {},
    };
  });

  const unregisteredCount = activeEmployees.length - registeredCount;
  const sunday = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sunday))}`;

  return {
    weekMonday: targetMondayIso,
    weekLabel,
    weekRange: `${days[0].dateVn} - ${days[6].dateVn}`,
    shifts: mockShiftConfigs,
    days,
    employees,
    summary: {
      registeredCount,
      unregisteredCount,
      totalEmployees: activeEmployees.length,
      totalAvailable,
      totalBusy,
    },
  };
}

export function getMockAvailability(employeeId, weekMondayIso) {
  const currentMonday = mondayOf(getNow());
  const targetMondayIso = weekMondayIso || toISO(addDays(currentMonday, 7));
  const targetMonday = new Date(targetMondayIso);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(targetMonday, i);
    const dayNames = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ nhật"];
    const dIso = toISO(d);
    return {
      dayIndex: i,
      dayName: dayNames[i],
      dateIso: dIso,
      dateVn: toVN(dIso).slice(0, 5),
    };
  });

  const weekStore = savedAvailabilityStore[targetMondayIso] || {};
  const slots = weekStore[employeeId] || {};
  const isRegistered = Object.keys(slots).length > 0;
  const sunday = addDays(targetMonday, 6);
  const weekLabel = `Tuần ${toVN(targetMondayIso)} – ${toVN(toISO(sunday))}`;

  return {
    id: `avail_${employeeId}_${targetMondayIso}`,
    type: "availability",
    employeeId,
    weekMonday: targetMondayIso,
    weekLabel,
    deadlineAt: "2026-10-23T23:59:59.999Z",
    status: isRegistered ? "submitted" : "draft",
    version: 1,
    submittedAt: isRegistered ? "2026-10-23T14:30:00Z" : null,
    updatedAt: isRegistered ? "2026-10-23T14:30:00Z" : null,
    slots,
    shifts: mockShiftConfigs,
    days,
    logs: [],
  };
}

export function saveMockAvailability(employeeId, weekMonday, slots, options = {}) {
  if (!savedAvailabilityStore[weekMonday]) {
    savedAvailabilityStore[weekMonday] = {};
  }
  savedAvailabilityStore[weekMonday][employeeId] = {
    ...(savedAvailabilityStore[weekMonday][employeeId] || {}),
    ...slots,
  };
  return {
    id: `avail_${employeeId}_${weekMonday}`,
    employeeId,
    weekMonday,
    slots: savedAvailabilityStore[weekMonday][employeeId],
    status: "submitted",
    version: (options.expectedVersion || 1) + 1,
  };
}

export function isMockEmployeeAvailable(empId, dayIndex, shiftName, weekMonday) {
  const targetMonIso = weekMonday || toISO(mondayOf(getNow()));
  const weekStore = savedAvailabilityStore[targetMonIso];
  if (!weekStore || !weekStore[empId]) return true;
  return weekStore[empId][`${dayIndex}_${shiftName}`] === "available";
}

export const saveMockStaffAvailability = saveMockAvailability;

export default {
  getMockWeeklyAvailability,
  saveMockStaffAvailability,
  getMockAvailability,
  saveMockAvailability,
  isMockEmployeeAvailable,
};


