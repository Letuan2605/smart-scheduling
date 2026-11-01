/**
 * File: src/mocks/attendanceMock.js
 * Dữ liệu chấm công và đối soát mẫu (Static Mock Data)
 */

export const STATUSES = [

  "On-Time",
  "Late",
  "Early-Departure",
  "Absent",
  "Missing-Checkout",
  "On-Leave",
  "In-Progress",
  "Upcoming",
];

const mockAttendanceRows = [
  // Thứ 2 (26/10/2026)
  {
    id: "ATT-001",
    iso: "2026-10-26",
    date: "26/10/2026",
    employeeId: "NV001",
    employeeName: "Nguyễn Văn An",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-002",
    iso: "2026-10-26",
    date: "26/10/2026",
    employeeId: "NV002",
    employeeName: "Trần Thị Bích",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 350,
    checkIn: "06:10",
    checkOut: "12:00",
    lateMin: 10,
    earlyMin: 0,
    status: "Late",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-003",
    iso: "2026-10-26",
    date: "26/10/2026",
    employeeId: "NV005",
    employeeName: "Hoàng Văn Nam",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 270,
    checkIn: "12:00",
    checkOut: "16:30",
    lateMin: 0,
    earlyMin: 30,
    status: "Early-Departure",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-004",
    iso: "2026-10-26",
    date: "26/10/2026",
    employeeId: "NV007",
    employeeName: "Vũ Minh Thảo",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "12:00",
    checkOut: "17:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },

  // Thứ 3 (27/10/2026)
  {
    id: "ATT-005",
    iso: "2026-10-27",
    date: "27/10/2026",
    employeeId: "NV007",
    employeeName: "Vũ Minh Thảo",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Missing-Checkout",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-006",
    iso: "2026-10-27",
    date: "27/10/2026",
    employeeId: "NV008",
    employeeName: "Đặng Hoàng Yến",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-007",
    iso: "2026-10-27",
    date: "27/10/2026",
    employeeId: "NV003",
    employeeName: "Lê Minh Cường",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Absent",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },

  // Thứ 4 (28/10/2026)
  {
    id: "ATT-008",
    iso: "2026-10-28",
    date: "28/10/2026",
    employeeId: "NV002",
    employeeName: "Trần Thị Bích",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-009",
    iso: "2026-10-28",
    date: "28/10/2026",
    employeeId: "NV003",
    employeeName: "Lê Minh Cường",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Leave",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-010",
    iso: "2026-10-28",
    date: "28/10/2026",
    employeeId: "NV005",
    employeeName: "Hoàng Văn Nam",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-011",
    iso: "2026-10-28",
    date: "28/10/2026",
    employeeId: "NV001",
    employeeName: "Nguyễn Văn An",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "12:00",
    checkOut: "17:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },

  // Thứ 5 (29/10/2026)
  {
    id: "ATT-012",
    iso: "2026-10-29",
    date: "29/10/2026",
    employeeId: "NV007",
    employeeName: "Vũ Minh Thảo",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-013",
    iso: "2026-10-29",
    date: "29/10/2026",
    employeeId: "NV005",
    employeeName: "Hoàng Văn Nam",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "12:00",
    checkOut: "17:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-014",
    iso: "2026-10-29",
    date: "29/10/2026",
    employeeId: "NV008",
    employeeName: "Đặng Hoàng Yến",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "12:00",
    checkOut: "17:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-015",
    iso: "2026-10-29",
    date: "29/10/2026",
    employeeId: "NV003",
    employeeName: "Lê Minh Cường",
    shiftName: "Ca tối",
    scheduled: "17:00 - 22:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "17:00",
    checkOut: "22:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: true,
    isHoliday: false,
    coefficient: 1.2,
  },

  // Thứ 6 (30/10/2026)
  {
    id: "ATT-016",
    iso: "2026-10-30",
    date: "30/10/2026",
    employeeId: "NV001",
    employeeName: "Nguyễn Văn An",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-017",
    iso: "2026-10-30",
    date: "30/10/2026",
    employeeId: "NV002",
    employeeName: "Trần Thị Bích",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-018",
    iso: "2026-10-30",
    date: "30/10/2026",
    employeeId: "NV003",
    employeeName: "Lê Minh Cường",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "12:00",
    checkOut: "17:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-019",
    iso: "2026-10-30",
    date: "30/10/2026",
    employeeId: "NV005",
    employeeName: "Hoàng Văn Nam",
    shiftName: "Ca tối",
    scheduled: "17:00 - 22:00",
    scheduledMin: 300,
    actualMin: 300,
    checkIn: "17:00",
    checkOut: "22:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: true,
    isHoliday: false,
    coefficient: 1.2,
  },

  // Thứ 7 (31/10/2026)
  {
    id: "ATT-020",
    iso: "2026-10-31",
    date: "31/10/2026",
    employeeId: "NV002",
    employeeName: "Trần Thị Bích",
    shiftName: "Ca sáng",
    scheduled: "06:00 - 12:00",
    scheduledMin: 360,
    actualMin: 360,
    checkIn: "06:00",
    checkOut: "12:00",
    lateMin: 0,
    earlyMin: 0,
    status: "On-Time",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-021",
    shift_id: "shift_2026-10-26_T7_afternoon_NV001",
    iso: "2026-10-31",
    date: "31/10/2026",
    employeeId: "NV001",
    employeeName: "Nguyễn Văn An",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Upcoming",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-022",
    iso: "2026-10-31",
    date: "31/10/2026",
    employeeId: "NV007",
    employeeName: "Vũ Minh Thảo",
    shiftName: "Ca chiều",
    scheduled: "12:00 - 17:00",
    scheduledMin: 300,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Upcoming",
    adjusted: false,
    locked: false,
    isNight: false,
    isHoliday: false,
    coefficient: 1.0,
  },
  {
    id: "ATT-023",
    iso: "2026-10-31",
    date: "31/10/2026",
    employeeId: "NV005",
    employeeName: "Hoàng Văn Nam",
    shiftName: "Ca tối",
    scheduled: "17:00 - 22:00",
    scheduledMin: 300,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Upcoming",
    adjusted: false,
    locked: false,
    isNight: true,
    isHoliday: false,
    coefficient: 1.2,
  },
  {
    id: "ATT-024",
    iso: "2026-10-31",
    date: "31/10/2026",
    employeeId: "NV008",
    employeeName: "Đặng Hoàng Yến",
    shiftName: "Ca tối",
    scheduled: "17:00 - 22:00",
    scheduledMin: 300,
    actualMin: 0,
    checkIn: "",
    checkOut: "",
    lateMin: 0,
    earlyMin: 0,
    status: "Upcoming",
    adjusted: false,
    locked: false,
    isNight: true,
    isHoliday: false,
    coefficient: 1.2,
  },
];

export function getMockAttendanceRows() {
  return JSON.parse(JSON.stringify(mockAttendanceRows));
}

export function buildAttendance({ employeeId = "all", status = "all" } = {}) {
  let filtered = [...mockAttendanceRows];
  if (employeeId !== "all") {
    filtered = filtered.filter((r) => r.employeeId === employeeId);
  }
  if (status !== "all") {
    filtered = filtered.filter((r) => r.status === status);
  }

  const counts = {
    total: mockAttendanceRows.length,
    completedTotal: mockAttendanceRows.filter(
      (r) =>
        r.status === "On-Time" ||
        r.status === "Late" ||
        r.status === "Early-Departure" ||
        r.status === "Missing-Checkout" ||
        r.status === "Absent"
    ).length,
    "On-Time": mockAttendanceRows.filter((r) => r.status === "On-Time").length,
    Late: mockAttendanceRows.filter((r) => r.status === "Late").length,
    "Early-Departure": mockAttendanceRows.filter((r) => r.status === "Early-Departure").length,
    Absent: mockAttendanceRows.filter((r) => r.status === "Absent").length,
    "Missing-Checkout": mockAttendanceRows.filter((r) => r.status === "Missing-Checkout").length,
    "On-Leave": mockAttendanceRows.filter((r) => r.status === "On-Leave").length,
    "In-Progress": 0,
    Upcoming: mockAttendanceRows.filter((r) => r.status === "Upcoming").length,
  };

  return {
    periodLabel: "Tuần 26/10/2026 - 01/11/2026",
    from: "2026-10-26",
    to: "2026-11-01",
    counts,
    rows: filtered,
  };
}

export function adjustRecord(id, payload) {
  // BACKEND: Cập nhật giờ chấm công và lưu vết kiểm toán vào attendance_adjustments
  const row = mockAttendanceRows.find((r) => r.id === id);
  if (row) {
    if (payload.in) row.checkIn = payload.in;
    if (payload.out) row.checkOut = payload.out;
    row.adjusted = true;
    row.adjustReason = payload.reason;
  }
  return { success: true, row };
}

export function recordHistory() {
  return [
    {
      at: "2026-10-26T12:05:00Z",
      by: "Quản lý Cửa Hàng",
      oldIn: "06:10",
      newIn: "06:05",
      reason: "Nhân viên báo máy quét vân tay lỗi",
    },
  ];
}

// Staff self-service attendance mock state
const staffCheckinState = {
  isCheckedIn: false,
  checkInTime: null,
  shift: {
    shiftName: "Ca sáng",
    time: "06:00 - 12:00",
    date: "Hôm nay, 31/10/2026",
  },
};

export function checkInStaffMock(data) {
  // BACKEND: Ghi nhận check-in của nhân viên kèm GPS/Wi-Fi
  staffCheckinState.isCheckedIn = true;
  const timeStr = "11:50";
  staffCheckinState.checkInTime = timeStr;
  const targetShiftId = data?.shift_id || data?.shiftId;
  const empId = data?.employeeId || "NV001";
  const row = mockAttendanceRows.find(
    (r) =>
      (targetShiftId && (r.shift_id === targetShiftId || r.id === targetShiftId)) ||
      (r.employeeId === empId && r.iso === "2026-10-31"),
  );
  if (row) {
    row.checkIn = timeStr;
    row.status = "In_Progress";
  }
  return { ok: true, success: true, serverTime: timeStr, ...staffCheckinState };
}

export function checkOutStaffMock(data) {
  // BACKEND: Ghi nhận check-out của nhân viên
  staffCheckinState.isCheckedIn = false;
  const timeStr = "17:00";
  const targetShiftId = data?.shift_id || data?.shiftId;
  const empId = data?.employeeId || "NV001";
  const row = mockAttendanceRows.find(
    (r) =>
      (targetShiftId && (r.shift_id === targetShiftId || r.id === targetShiftId)) ||
      (r.employeeId === empId && r.iso === "2026-10-31"),
  );
  if (row) {
    row.checkOut = timeStr;
    row.status = "Completed";
    row.actualMin = row.scheduledMin || 300;
  }
  return { ok: true, success: true, serverTime: timeStr, workedMinutes: 300 };
}

export function getStaffAttendanceStatus(empId) {
  const rawList = empId
    ? mockAttendanceRows.filter((r) => r.employeeId === empId)
    : mockAttendanceRows;
  const records = rawList.map((r) => ({
    ...r,
    shift_id: r.id,
    check_in_at: r.checkIn ? `${r.iso}T${r.checkIn}:00` : null,
    check_out_at: r.checkOut ? `${r.iso}T${r.checkOut}:00` : null,
    late_minutes: r.lateMin || 0,
    early_minutes: r.earlyMin || 0,
    total_working_minutes: r.actualMin || 0,
    shift: {
      id: r.id,
      shift_name: r.shiftName,
      shiftName: r.shiftName,
      start_time: r.scheduled?.split(" - ")[0] || "06:00",
      end_time: r.scheduled?.split(" - ")[1] || "12:00",
      startTime: r.scheduled?.split(" - ")[0] || "06:00",
      endTime: r.scheduled?.split(" - ")[1] || "12:00",
      date: r.iso,
    },
  }));
  return {
    ...staffCheckinState,
    records,
  };
}

export function submitExplanationMock(payload) {
  // BACKEND: Nộp giải trình chấm công vào bảng attendance_explanations
  return { success: true, payload };
}

export function listMyExplanationsMock() {
  return [];
}

export function listExplanationsForManagerMock() {
  return [];
}

export function approveExplanationMock(id) {
  // BACKEND: Quản lý phê duyệt giải trình chấm công
  return { success: true, id };
}

export function rejectExplanationMock(id, reason) {
  // BACKEND: Quản lý từ chối giải trình chấm công
  return { success: true, id, reason };
}


export const createMockCheckIn = (data) => checkInStaffMock(data);
export const createMockCheckOut = (data) => checkOutStaffMock(data);
export const getMockAttendance = (params) => {
  const empId = typeof params === "string" ? params : params?.employeeId;
  return getStaffAttendanceStatus(empId);
};
export const getMockAttendanceConfig = () => ({
  allowedRadiusMeters: 100,
  officeCoords: { lat: 10.7769, lng: 106.7009 },
  photoRequired: true,
  wifiBssid: "00:11:22:33:44:55",
});
export const submitExplanation = (payload) => submitExplanationMock(payload);
export const listMyExplanations = () => listMyExplanationsMock();
export const cancelExplanation = (id) => ({ success: true, id });
export const listExplanationsForManager = () => listExplanationsForManagerMock();
export const approveExplanation = (id) => approveExplanationMock(id);
export const rejectExplanation = (id, reason) => rejectExplanationMock(id, reason);
export const getAttendanceRecordHistory = (id) => recordHistory(id);
export const adjustMockAttendance = (id, patch) => adjustRecord(id, patch);

export default {
  STATUSES,
  buildAttendance,
  getMockAttendanceRows,
  adjustRecord,
  recordHistory,
  checkInStaffMock,
  checkOutStaffMock,
  getStaffAttendanceStatus,
  submitExplanationMock,
  listMyExplanationsMock,
  listExplanationsForManagerMock,
  approveExplanationMock,
  rejectExplanationMock,
  createMockCheckIn,
  createMockCheckOut,
  getMockAttendance,
  getMockAttendanceConfig,
  submitExplanation,
  listMyExplanations,
  cancelExplanation,
  listExplanationsForManager,
  approveExplanation,
  rejectExplanation,
  getAttendanceRecordHistory,
  adjustMockAttendance,
};