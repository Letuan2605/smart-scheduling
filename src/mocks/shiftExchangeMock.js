// =============================================================================
// QUẢN LÝ DỮ LIỆU ĐỔI CA (SHIFT EXCHANGE MOCK STORE - US 2.13)
// Đã chuyển về src/mocks/shiftExchangeMockData.js và lưu trữ tập trung qua db.js
// =============================================================================

import {
  loadDb,
  getEmployeeById,
  getSavedSchedules,
  saveSchedules,
  getExchangeRequests as dbGetExchangeRequests,
  saveExchangeRequests as dbSaveExchangeRequests,
  syncAttendanceExchange,
  isPeriodLocked,
  hasShiftStarted,
  getNow,
  startOfDay,
  mondayOf,
  addDays,
  toISO,
} from "./db.js";
import { initialExchangeRequests } from "./initialData.js";

export { initialExchangeRequests };

export const getExchangeRequests = () => {
  return dbGetExchangeRequests();
};

export const saveExchangeRequests = (requests) => {
  return dbSaveExchangeRequests(requests);
};

export function parseToIsoDate(val) {
  if (!val) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  const m = String(val).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) {
    const [, d, mo, y] = m;
    return `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }
  return null;
}

// Tạo yêu cầu đổi ca mới (Dành cho Staff)
export const createExchangeRequest = ({
  requesterId,
  requesterShift,
  targetEmployeeId,
  targetShift = null,
  exchangeType = "swap",
  reason = "",
}) => {
  const requester = getEmployeeById(requesterId);
  const target = getEmployeeById(targetEmployeeId);

  if (!requester || !target) {
    throw new Error("Không tìm thấy thông tin nhân viên!");
  }

  // Chặn nhân viên đã nghỉ việc tham gia đổi ca
  if (requester.status === "Nghỉ việc" || target.status === "Nghỉ việc") {
    throw new Error("Nhân viên đã nghỉ việc, không thể tham gia yêu cầu đổi ca.");
  }

  // Kiểm tra ràng buộc kỹ năng (Role_Tag) theo US 2.13 (so sánh roleTag, không so role)
  if (requester.roleTag !== target.roleTag) {
    throw new Error(
      `Không thể đổi ca khác vị trí chuyên môn (Role_Tag)! Bạn là "${requester.roleTag}", đồng nghiệp là "${target.roleTag}".`
    );
  }

  // Chặn đổi ca khi kỳ lương đã chốt sổ
  const reqIso = requesterShift?.isoDate || parseToIsoDate(requesterShift?.date) || toISO(getNow());
  if (isPeriodLocked(reqIso)) {
    throw new Error("Ca làm việc thuộc kỳ lương đã chốt sổ, không thể tạo yêu cầu đổi ca!");
  }

  // Chặn đổi ca khi ca đã bắt đầu
  const reqStart = requesterShift?.time?.split("-")[0]?.trim() || (requesterShift?.shiftId === "morning" ? "06:00" : requesterShift?.shiftId === "afternoon" ? "12:00" : "17:00");
  if (hasShiftStarted(reqIso, reqStart)) {
    throw new Error("Ca làm việc đã bắt đầu hoặc đã qua, không thể tạo yêu cầu đổi ca!");
  }

  const requesterIsoDate =
    requesterShift?.isoDate ||
    parseToIsoDate(requesterShift?.date) ||
    toISO(getNow());

  const targetIsoDate = targetShift
    ? (targetShift.isoDate || parseToIsoDate(targetShift.date) || requesterIsoDate)
    : null;

  const normalizedRequesterShift = requesterShift
    ? { ...requesterShift, isoDate: requesterIsoDate }
    : null;

  const normalizedTargetShift = targetShift
    ? { ...targetShift, isoDate: targetIsoDate }
    : null;

  const newId = `EX-2026-${String(Math.floor(100 + Math.random() * 900))}`;
  const now = getNow();
  const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}`;

  const newReq = {
    id: newId,
    requesterId: requester.id,
    requesterShift: normalizedRequesterShift,
    targetEmployeeId: target.id,
    targetShift: normalizedTargetShift,
    exchangeType,
    reason,
    status: "pending_peer", // Chờ đồng nghiệp xác nhận
    createdAt: timeStr,
    peerRespondedAt: null,
    managerNote: "",
  };

  const requests = getExchangeRequests();
  const updated = [newReq, ...requests];
  saveExchangeRequests(updated);
  return newReq;
};

// Đồng nghiệp phản hồi yêu cầu (Chấp nhận hoặc Từ chối)
export const peerRespondExchange = (requestId, { accepted, rejectReason = "" }) => {
  const requests = getExchangeRequests();
  const now = getNow();
  const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}`;

  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;

    if (accepted) {
      return {
        ...req,
        status: "pending_manager", // Chuyển cho Quản lý duyệt
        peerRespondedAt: timeStr,
      };
    } else {
      return {
        ...req,
        status: "rejected",
        peerRespondedAt: timeStr,
        rejectReason: rejectReason || "Đồng nghiệp từ chối đổi ca.",
      };
    }
  });

  saveExchangeRequests(updated);
  return updated.find((r) => r.id === requestId);
};

// Quản lý phê duyệt yêu cầu đổi ca
export const managerApproveExchange = (requestId, managerNote = "") => {
  const requests = getExchangeRequests();
  const targetReq = requests.find((r) => r.id === requestId);
  if (!targetReq) throw new Error("Không tìm thấy yêu cầu đổi ca!");

  // 1. Kiểm tra trạng thái: Bắt buộc phải là "pending_manager"
  if (targetReq.status !== "pending_manager") {
    throw new Error(
      `Chỉ có thể phê duyệt yêu cầu đang ở trạng thái 'Chờ quản lý duyệt' (pending_manager)! Trạng thái hiện tại: ${targetReq.status}.`
    );
  }

  const { requesterId, targetEmployeeId, requesterShift, targetShift, exchangeType } = targetReq;
  const emp1 = getEmployeeById(requesterId);
  const emp2 = getEmployeeById(targetEmployeeId);
  if (!emp1 || !emp2) {
    throw new Error("Không tìm thấy thông tin nhân viên tham gia đổi ca!");
  }

  // 2. Cùng Role_Tag (so sánh roleTag, không so sánh role)
  if (emp1.roleTag !== emp2.roleTag) {
    throw new Error(
      `Không thể phê duyệt đổi ca khác Role_Tag! "${emp1.name}" là "${emp1.roleTag}", "${emp2.name}" là "${emp2.roleTag}".`
    );
  }

  // 3. Người nhận và người yêu cầu phải còn "Đang làm việc"
  if (emp2.status !== "Đang làm việc") {
    throw new Error(`Nhân viên nhận ca "${emp2.name}" không còn ở trạng thái "Đang làm việc" (hiện tại: ${emp2.status})!`);
  }
  if (emp1.status !== "Đang làm việc") {
    throw new Error(`Nhân viên yêu cầu đổi ca "${emp1.name}" không còn ở trạng thái "Đang làm việc" (hiện tại: ${emp1.status})!`);
  }

  const reqIso = targetReq.requesterShift?.isoDate || parseToIsoDate(targetReq.requesterShift?.date);
  const targetIso = targetShift ? (targetShift.isoDate || parseToIsoDate(targetShift.date)) : null;

  // 4. Chặn đổi ca khi ca thuộc kỳ lương đã chốt sổ (isPeriodLocked)
  if (isPeriodLocked(reqIso) || (targetIso && isPeriodLocked(targetIso))) {
    throw new Error("Ca làm việc thuộc kỳ lương đã chốt sổ, không thể đổi ca!");
  }

  // 5. Kiểm tra tuần áp dụng
  const today = startOfDay(getNow());
  const monday = mondayOf(today);
  const sunday = addDays(monday, 6);
  const monIso = toISO(monday);
  const sunIso = toISO(sunday);

  if (!reqIso || reqIso < monIso || reqIso > sunIso) {
    throw new Error("Ngày này không thuộc lịch đang áp dụng");
  }

  if (exchangeType === "swap" && targetShift) {
    if (!targetIso || targetIso < monIso || targetIso > sunIso) {
      throw new Error("Ngày này không thuộc lịch đang áp dụng");
    }
  }

  // 6. Chặn đổi ca khi ca đã bắt đầu
  const time1 = requesterShift?.time?.split("-")[0]?.trim() || (requesterShift?.shiftId === "morning" ? "06:00" : requesterShift?.shiftId === "afternoon" ? "12:00" : "17:00");
  if (hasShiftStarted(reqIso, time1)) {
    throw new Error("Ca làm việc đã bắt đầu hoặc đã qua, không thể đổi ca!");
  }
  if (exchangeType === "swap" && targetShift) {
    const time2 = targetShift.time?.split("-")[0]?.trim() || (targetShift.shiftId === "morning" ? "06:00" : targetShift.shiftId === "afternoon" ? "12:00" : "17:00");
    if (hasShiftStarted(targetIso, time2)) {
      throw new Error("Ca làm việc đã bắt đầu hoặc đã qua, không thể đổi ca!");
    }
  }

  // 7. Chặn đổi ca khi ca đã có check-in
  const db = loadDb();
  const att1 = (db.attendance || []).find(
    (a) =>
      a.employeeId === requesterId &&
      a.iso === reqIso &&
      (a.shiftName === requesterShift?.shiftName || (requesterShift?.shiftName && a.shiftName.includes(requesterShift.shiftName)))
  );
  if (att1 && att1.checkInMin != null) {
    throw new Error(`Ca làm việc của "${emp1.name}" đã có dữ liệu chấm công (check-in), không thể đổi ca!`);
  }
  if (exchangeType === "swap" && targetShift) {
    const att2 = (db.attendance || []).find(
      (a) =>
        a.employeeId === targetEmployeeId &&
        a.iso === targetIso &&
        (a.shiftName === targetShift?.shiftName || (targetShift?.shiftName && a.shiftName.includes(targetShift.shiftName)))
    );
    if (att2 && att2.checkInMin != null) {
      throw new Error(`Ca làm việc của "${emp2.name}" đã có dữ liệu chấm công (check-in), không thể đổi ca!`);
    }
  }

  // Đồng bộ hoán đổi trực tiếp trong Lịch tuần (schedules) - KHÔNG nuốt lỗi
  const schedules = getSavedSchedules();

  if (requesterShift?.dayId && requesterShift?.shiftId) {
    const shiftKey1 = `${requesterShift.shiftId}_${requesterShift.dayId}`;
    const shift1 = schedules[shiftKey1];

    if (!shift1) {
      throw new Error(`Không tìm thấy ca làm việc ${shiftKey1} trong lịch!`);
    }

    // 8. Kiểm tra trùng ca/giờ
    if (shift1.assigned.some((e) => (typeof e === "string" ? e : e?.id) === targetEmployeeId)) {
      throw new Error(`Nhân viên "${emp2.name}" đã được phân công trong ca này rồi, không thể nhận thêm!`);
    }

    if (exchangeType === "swap" && targetShift?.dayId && targetShift?.shiftId) {
      const shiftKey2 = `${targetShift.shiftId}_${targetShift.dayId}`;
      const shift2 = schedules[shiftKey2];

      if (!shift2) {
        throw new Error(`Không tìm thấy ca làm việc ${shiftKey2} trong lịch!`);
      }

      if (shift2.assigned.some((e) => (typeof e === "string" ? e : e?.id) === requesterId)) {
        throw new Error(`Nhân viên "${emp1.name}" đã được phân công trong ca này rồi, không thể nhận thêm!`);
      }

      // Đổi chỗ emp1 và emp2 giữa 2 ca
      shift1.assigned = (shift1.assigned || []).filter(
        (e) => (typeof e === "string" ? e : e?.id) !== requesterId
      );
      if (emp2 && !shift1.assigned.some((e) => (typeof e === "string" ? e : e?.id) === targetEmployeeId)) {
        shift1.assigned.push(emp2);
      }

      shift2.assigned = (shift2.assigned || []).filter(
        (e) => (typeof e === "string" ? e : e?.id) !== targetEmployeeId
      );
      if (emp1 && !shift2.assigned.some((e) => (typeof e === "string" ? e : e?.id) === requesterId)) {
        shift2.assigned.push(emp1);
      }
    } else {
      // Làm thay (Cover): thay emp1 bằng emp2
      shift1.assigned = (shift1.assigned || []).filter(
        (e) => (typeof e === "string" ? e : e?.id) !== requesterId
      );
      if (emp2 && !shift1.assigned.some((e) => (typeof e === "string" ? e : e?.id) === targetEmployeeId)) {
        shift1.assigned.push(emp2);
      }
    }

    saveSchedules(schedules);

    // K5: Đồng bộ hoán đổi ca vào sổ cái chấm công db.attendance
    syncAttendanceExchange({
      requesterId,
      targetEmployeeId,
      requesterShift,
      targetShift,
      exchangeType,
      reqId: targetReq.id,
    });
  }

  // Cập nhật trạng thái yêu cầu sau khi các bước nghiệp vụ đã hoàn tất thành công
  const now = getNow();
  const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}`;

  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    return {
      ...req,
      status: "approved",
      managerRespondedAt: timeStr,
      managerNote: managerNote || "Quản lý đã phê duyệt thành công.",
    };
  });

  saveExchangeRequests(updated);
  return updated.find((r) => r.id === requestId);
};

// Quản lý từ chối yêu cầu đổi ca
export const managerRejectExchange = (requestId, reason = "") => {
  const requests = getExchangeRequests();
  const now = getNow();
  const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}`;

  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    return {
      ...req,
      status: "rejected",
      managerRespondedAt: timeStr,
      rejectReason: reason || "Quản lý từ chối yêu cầu đổi ca.",
    };
  });

  saveExchangeRequests(updated);
  return updated.find((r) => r.id === requestId);
};

// Người gửi hủy yêu cầu (khi chưa được Manager duyệt)
export const cancelExchangeRequest = (requestId) => {
  const requests = getExchangeRequests();
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    if (req.status === "approved") {
      throw new Error("Không thể hủy yêu cầu đã được Quản lý duyệt!");
    }
    return {
      ...req,
      status: "cancelled",
    };
  });

  saveExchangeRequests(updated);
  return updated.find((r) => r.id === requestId);
};
