// =============================================================================
// FILE NÀY LÀM GÌ: Dịch vụ chấm công dùng chung cho Manager và Staff (US24, US25, US26)
// Loại: Service
// =============================================================================

import httpClient from "./httpClient.js";
import { attendanceMock, db, attendanceMocks } from "./adapters/index.js";
import { toISO, startOfDay, getNow } from "../utils/dateUtils.js";
import { getCurrentUser } from "./authService.js";

const buildAttendance = (...args) => (attendanceMock?.buildAttendance ? attendanceMock.buildAttendance(...args) : []);
const adjustRecord = (...args) => (attendanceMock?.adjustRecord ? attendanceMock.adjustRecord(...args) : undefined);
const recordHistory = (...args) => (attendanceMock?.recordHistory ? attendanceMock.recordHistory(...args) : undefined);

const loadDb = (...args) => (db?.loadDb ? db.loadDb(...args) : {});
const saveDb = (...args) => (db?.saveDb ? db.saveDb(...args) : undefined);
const notifyListeners = (...args) => (db?.notifyListeners ? db.notifyListeners(...args) : undefined);

const createMockCheckIn = (...args) => (attendanceMocks?.createMockCheckIn ? attendanceMocks.createMockCheckIn(...args) : undefined);
const createMockCheckOut = (...args) => (attendanceMocks?.createMockCheckOut ? attendanceMocks.createMockCheckOut(...args) : undefined);
const getMockAttendance = (...args) => (attendanceMocks?.getMockAttendance ? attendanceMocks.getMockAttendance(...args) : undefined);
const getMockAttendanceConfig = (...args) => (attendanceMocks?.getMockAttendanceConfig ? attendanceMocks.getMockAttendanceConfig(...args) : undefined);

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR11 - check-in/out và chỉnh chấm công
// Toàn bộ đọc/ghi mock đều đi qua mockAdapter / db.js / attendanceMock.js

export const subscribeAttendance = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

/**
 * Lấy trạng thái chấm công của nhân viên trong ngày hôm nay (dùng cho Topbar chip & Thẻ Ca hôm nay)
 */
export function getTodayAttendanceStatus(employeeId) {
  const db = loadDb();
  const now = getNow();
  const todayIso = toISO(startOfDay(now));

  const dayIndex = (now.getDay() + 6) % 7;
  const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  const todayKey = dayKeys[dayIndex];

  const schedules = db.schedules || {};
  const shiftDefs = {
    morning: { name: "Sáng", start: "06:00", end: "12:00" },
    afternoon: { name: "Chiều", start: "12:00", end: "17:00" },
    evening: { name: "Tối", start: "17:00", end: "22:00" },
  };

  let todayShift = null;
  ["morning", "afternoon", "evening"].forEach((code) => {
    const slot = schedules[`${code}_${todayKey}`];
    if (slot && Array.isArray(slot.assigned)) {
      const match = slot.assigned.find(
        (e) => (typeof e === "string" ? e : e.id) === employeeId
      );
      if (match) {
        todayShift = {
          code,
          ...shiftDefs[code],
          roleTag: typeof match === "object" ? match.roleTag || match.role : "Nhân viên",
        };
      }
    }
  });

  if (!todayShift) {
    return {
      hasShift: false,
      label: "Hôm nay không có ca",
      tone: "neutral",
      canCheckIn: false,
      isCheckedIn: false,
    };
  }

  const att = (db.attendance || []).find(
    (a) => a.employeeId === employeeId && a.iso === todayIso && a.shiftName === todayShift.name
  );

  const checkInMin = att?.checkInMin;
  if (checkInMin != null) {
    const hh = String(Math.floor(checkInMin / 60)).padStart(2, "0");
    const mm = String(checkInMin % 60).padStart(2, "0");
    return {
      hasShift: true,
      shiftName: todayShift.name,
      startTime: todayShift.start,
      endTime: todayShift.end,
      isCheckedIn: true,
      checkInTime: `${hh}:${mm}`,
      label: `Đã check-in ca ${todayShift.name} lúc ${hh}:${mm}`,
      tone: "success",
      canCheckIn: false,
    };
  }

  const currentMin = now.getHours() * 60 + now.getMinutes();
  const [startH, startM] = todayShift.start.split(":").map(Number);
  const shiftStartMin = startH * 60 + startM;
  const [endH, endM] = todayShift.end.split(":").map(Number);
  const shiftEndMin = endH * 60 + endM;

  if (currentMin >= shiftStartMin - 30 && currentMin <= shiftEndMin) {
    return {
      hasShift: true,
      shiftName: todayShift.name,
      startTime: todayShift.start,
      endTime: todayShift.end,
      isCheckedIn: false,
      label: `Sẵn sàng check-in ca ${todayShift.name}`,
      tone: "warning",
      canCheckIn: true,
    };
  }

  if (currentMin > shiftEndMin) {
    return {
      hasShift: true,
      shiftName: todayShift.name,
      startTime: todayShift.start,
      endTime: todayShift.end,
      isCheckedIn: false,
      label: `Ca ${todayShift.name} đã kết thúc`,
      tone: "neutral",
      canCheckIn: false,
    };
  }

  return {
    hasShift: true,
    shiftName: todayShift.name,
    startTime: todayShift.start,
    endTime: todayShift.end,
    isCheckedIn: false,
    label: `Chưa đến giờ check-in (Ca ${todayShift.name} ${todayShift.start})`,
    tone: "info",
    canCheckIn: false,
  };
}

/**
 * Thao tác check-in nhanh của nhân viên hôm nay
 */
export async function staffCheckInToday({ employeeId, shiftName }) {
  if (!USE_MOCK) {
    return httpClient.post("/attendance/check-in", { employeeId, shiftName }).then((r) => r.data);
  }

  const db = loadDb();
  const now = getNow();
  const todayIso = toISO(startOfDay(now));
  const currentMin = now.getHours() * 60 + now.getMinutes();

  if (!db.attendance) db.attendance = [];
  const idx = db.attendance.findIndex(
    (a) => a.employeeId === employeeId && a.iso === todayIso && (shiftName ? a.shiftName === shiftName : true)
  );

  const hh = String(Math.floor(currentMin / 60)).padStart(2, "0");
  const mm = String(currentMin % 60).padStart(2, "0");
  const timeStr = `${hh}:${mm}`;

  if (idx !== -1) {
    db.attendance[idx].checkInMin = currentMin;
    db.attendance[idx].checkIn = timeStr;
  } else {
    db.attendance.push({
      id: `${employeeId}_${todayIso}_${shiftName || "Sáng"}`,
      employeeId,
      iso: todayIso,
      shiftName: shiftName || "Sáng",
      checkInMin: currentMin,
      checkIn: timeStr,
      checkOutMin: null,
      openShiftBonus: 0,
      adjusted: false,
    });
  }

  saveDb();
  notifyListeners();
  return { success: true, checkInTime: timeStr };
}

// ---------- Staff (US24 - Check-in/out) ----------
export const getAttendanceConfig = () =>
  USE_MOCK
    ? Promise.resolve(getMockAttendanceConfig())
    : httpClient.get("/attendance/config").then((response) => response.data);

export const checkIn = (data) => {
  const u = getCurrentUser();
  if (u && u.role === "staff" && u.employeeId && data?.employeeId && data.employeeId !== u.employeeId) {
    throw new Error("Không thể chấm công hộ nhân viên khác.");
  }
  return USE_MOCK
    ? Promise.resolve(createMockCheckIn(data))
    : httpClient.post("/attendance/check-in", data).then((response) => response.data);
};

export const checkOut = (data) => {
  const u = getCurrentUser();
  if (u && u.role === "staff" && u.employeeId && data?.employeeId && data.employeeId !== u.employeeId) {
    throw new Error("Không thể chấm công hộ nhân viên khác.");
  }
  return USE_MOCK
    ? Promise.resolve(createMockCheckOut(data))
    : httpClient.post("/attendance/check-out", data).then((response) => response.data);
};

export const getAttendance = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockAttendance(params))
    : httpClient.get("/attendance", { params }).then((response) => response.data);

// ---------- Manager (US25 (Đối soát) & US26 (Điều chỉnh)) ----------

// Đối soát chấm công: danh sách bản ghi + thẻ tổng hợp theo trạng thái.
// params: { period: "week"|"month"|"range", from, to, employeeId, status }
export async function getAttendanceRecords(params) {
  if (USE_MOCK) return buildAttendance(params);
  const res = await httpClient.get("/attendance/reconciliation", { params });
  return res.data;
}

// Điều chỉnh một bản ghi. payload: { checkIn: "HH:MM", checkOut: "HH:MM", reason, modifier }
// Lỗi nghiệp vụ (thiếu lý do...) được ném ra dưới dạng Error có message tiếng Việt.
export async function adjustAttendance(id, payload) {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw new Error("Chỉ Quản lý mới có quyền điều chỉnh chấm công.");
  }
  if (USE_MOCK) return adjustRecord(id, payload);
  try {
    const res = await httpClient.put(`/attendance/${id}`, payload);
    return res.data;
  } catch (err) {
    throw new Error(err?.response?.data?.message ?? "Không lưu được điều chỉnh. Vui lòng thử lại.", { cause: err });
  }
}

// Lịch sử các lần điều chỉnh của một bản ghi
export async function getAttendanceHistory(id) {
  if (USE_MOCK) return recordHistory(id);
  const res = await httpClient.get(`/attendance/${id}/history`);
  return res.data;
}

// ---------- Giải trình chấm công (Staff & Manager) ----------

/**
 * Staff gửi giải trình chấm công
 */
export async function submitExplanation(payload) {
  if (USE_MOCK) return attendanceMock?.submitExplanation ? attendanceMock.submitExplanation(payload) : undefined;
  const res = await httpClient.post("/attendance/explanations", payload);
  return res.data;
}

/**
 * Staff lấy danh sách giải trình của bản thân
 */
export async function listMyExplanations(options) {
  if (USE_MOCK) return attendanceMock?.listMyExplanations ? attendanceMock.listMyExplanations(options) : [];
  const res = await httpClient.get("/attendance/explanations/my", { params: options });
  return res.data;
}

/**
 * Staff hủy giải trình đang chờ
 */
export async function cancelExplanation(id) {
  if (USE_MOCK) return attendanceMock?.cancelExplanation ? attendanceMock.cancelExplanation(id) : undefined;
  const res = await httpClient.delete(`/attendance/explanations/${id}`);
  return res.data;
}

/**
 * Manager lấy danh sách giải trình cần duyệt
 */
export async function listExplanationsForManager(options) {
  if (USE_MOCK) return attendanceMock?.listExplanationsForManager ? attendanceMock.listExplanationsForManager(options) : [];
  const res = await httpClient.get("/attendance/explanations/manage", { params: options });
  return res.data;
}

/**
 * Manager duyệt giải trình
 */
export async function approveExplanation(explanationId, options) {
  if (USE_MOCK) return attendanceMock?.approveExplanation ? attendanceMock.approveExplanation(explanationId, options) : undefined;
  const res = await httpClient.post(`/attendance/explanations/${explanationId}/approve`, options);
  return res.data;
}

/**
 * Manager từ chối giải trình
 */
export async function rejectExplanation(explanationId, options) {
  if (USE_MOCK) return attendanceMock?.rejectExplanation ? attendanceMock.rejectExplanation(explanationId, options) : undefined;
  const res = await httpClient.post(`/attendance/explanations/${explanationId}/reject`, options);
  return res.data;
}

/**
 * Lấy lịch sử điều chỉnh chi tiết của bản ghi
 */
export function getAttendanceRecordHistory(recordId) {
  if (USE_MOCK) return attendanceMock?.getAttendanceRecordHistory ? attendanceMock.getAttendanceRecordHistory(recordId) : [];
  return httpClient.get(`/attendance/records/${recordId}/history`).then((r) => r.data);
}

/**
 * Điều chỉnh bản ghi chấm công trực tiếp trên mock (dùng trong reconciliation)
 */
export function adjustMockAttendance(recordId, patch) {
  if (USE_MOCK) return attendanceMock?.adjustMockAttendance ? attendanceMock.adjustMockAttendance(recordId, patch) : undefined;
  return httpClient.put(`/attendance/records/${recordId}`, patch).then((r) => r.data);
}

