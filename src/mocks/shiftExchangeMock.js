// MOCK-ONLY: xóa khi có backend.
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
  addNotification,
} from "./db.js";
import { initialExchangeRequests } from "./initialData.js";

export { initialExchangeRequests };

export const getExchangeRequests = () => {
  const requests = dbGetExchangeRequests();
  const db = loadDb();
  const employees = db.employees || [];
  return requests.map((req) => {
    const requester = employees.find((e) => e.id === req.requesterId);
    const target = employees.find((e) => e.id === req.targetEmployeeId);
    return {
      ...req,
      sender_id: req.requesterId,
      sender_name: req.requesterName || requester?.name || "Nhân viên",
      sender_email: requester?.email || "",
      recipient_id: req.targetEmployeeId,
      recipient_name: req.targetEmployeeName || target?.name || "Đồng nghiệp",
      recipient_email: target?.email || "",
      shift: req.requesterShift,
      note: req.reason,
      sent_at: req.createdAt,
    };
  });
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

function normalizeRoleStr(val) {
  return String(val ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

// Tạo yêu cầu đổi ca mới (Hỗ trợ cả Staff và Manager)
export const createExchangeRequest = (params) => {
  let {
    requesterId,
    requesterShift,
    targetEmployeeId,
    targetShift = null,
    exchangeType = "cover",
    reason = "",
    shift,
    recipient_id,
    note,
  } = params || {};

  if (shift && !requesterShift) requesterShift = shift;
  if (recipient_id && !targetEmployeeId) targetEmployeeId = recipient_id;
  if (note && !reason) reason = note;
  if (!requesterId) {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      requesterId = u?.employeeId || u?.id;
    } catch {
      // bỏ qua nếu không có localStorage
    }
  }
  if (!targetShift) {
    exchangeType = "cover";
  }

  if (requesterShift) {
    const rawTime = requesterShift.time || (requesterShift.startTime && requesterShift.endTime ? `${requesterShift.startTime} - ${requesterShift.endTime}` : "");
    const rawName = requesterShift.shiftName || requesterShift.shift_name || requesterShift.name || "Ca làm việc";
    const shiftId = requesterShift.shiftId || (rawName.toLowerCase().includes("sáng") || rawName.toLowerCase().includes("morning") ? "morning" : rawName.toLowerCase().includes("chiều") || rawName.toLowerCase().includes("afternoon") ? "afternoon" : "evening");
    
    let dayId = requesterShift.dayId;
    const isoDate = requesterShift.isoDate || parseToIsoDate(requesterShift.date) || requesterShift.date;
    if (!dayId && isoDate) {
      const d = new Date(isoDate);
      const dayMap = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
      dayId = dayMap[d.getDay()];
    }

    requesterShift = {
      ...requesterShift,
      shiftId,
      shiftName: rawName,
      time: rawTime,
      dayId,
      isoDate,
    };
  }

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
  if (normalizeRoleStr(requester.roleTag) !== normalizeRoleStr(target.roleTag)) {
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

  // Gửi thông báo cho đồng nghiệp được yêu cầu đổi ca (Staff B)
  const db = loadDb();
  const targetUser = (db.users || []).find((u) => u.id === target.userId || u.employeeId === target.id);
  if (targetUser) {
    addNotification({
      recipientUserId: targetUser.id,
      title: "Yêu cầu đổi ca mới",
      message: `${requester.name} gửi yêu cầu đổi ca trực với bạn.`,
      type: "shift_exchange",
      link: "/employees/shift-exchange",
    });
  }

  return newReq;
};

// Đồng nghiệp phản hồi yêu cầu (Chấp nhận hoặc Từ chối)
export const peerRespondExchange = (requestId, options = {}) => {
  const accepted = options.accepted !== undefined ? options.accepted : options.action === "accept";
  const rejectReason = options.rejectReason || options.reason || "";
  const requests = getExchangeRequests();
  const now = getNow();
  const timeStr = `${String(now.getDate()).padStart(2, "0")}/${String(
    now.getMonth() + 1
  ).padStart(2, "0")}/${now.getFullYear()} ${String(now.getHours()).padStart(
    2,
    "0"
  )}:${String(now.getMinutes()).padStart(2, "0")}`;

  let targetReq = null;
  const updated = requests.map((req) => {
    if (req.id !== requestId) return req;
    targetReq = req;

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

  // Gửi thông báo theo kết quả phản hồi của đồng nghiệp
  if (targetReq) {
    const db = loadDb();
    const emp1 = getEmployeeById(targetReq.requesterId);
    const emp2 = getEmployeeById(targetReq.targetEmployeeId);
    const user1 = (db.users || []).find((u) => u.id === emp1?.userId || u.employeeId === emp1?.id);

    if (accepted) {
      // 1. Báo cho Quản lý có yêu cầu chờ duyệt
      addNotification({
        recipientUserId: "manager",
        title: "Yêu cầu đổi ca chờ duyệt",
        message: `${emp1?.name || "Nhân viên"} và ${emp2?.name || "đồng nghiệp"} đã đồng thuận đổi ca, chờ bạn phê duyệt.`,
        type: "shift_exchange",
        link: "/manager/shift-exchange",
      });
      // 2. Báo cho Staff A biết đồng nghiệp đã đồng ý
      if (user1) {
        addNotification({
          recipientUserId: user1.id,
          title: "Đồng nghiệp đã đồng ý đổi ca",
          message: `${emp2?.name || "Đồng nghiệp"} đã đồng ý đổi ca. Đang chờ Quản lý phê duyệt.`,
          type: "shift_exchange",
          link: "/employees/shift-exchange",
        });
      }
    } else {
      // Báo cho Staff A biết đồng nghiệp từ chối
      if (user1) {
        addNotification({
          recipientUserId: user1.id,
          title: "Yêu cầu đổi ca bị từ chối",
          message: `${emp2?.name || "Đồng nghiệp"} đã từ chối yêu cầu đổi ca: ${rejectReason || "Đồng nghiệp từ chối đổi ca"}.`,
          type: "shift_exchange",
          link: "/employees/shift-exchange",
        });
      }
    }
  }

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

  // Gửi thông báo phê duyệt cho cả 2 nhân sự tham gia đổi ca
  const dbAppr = loadDb();
  const userA = (dbAppr.users || []).find((u) => u.id === emp1?.userId || u.employeeId === emp1?.id);
  const userB = (dbAppr.users || []).find((u) => u.id === emp2?.userId || u.employeeId === emp2?.id);
  if (userA) {
    addNotification({
      recipientUserId: userA.id,
      title: "Đổi ca thành công",
      message: "Quản lý đã phê duyệt yêu cầu đổi ca. Lịch làm việc của bạn đã được cập nhật.",
      type: "shift_exchange",
      link: "/employees/schedule",
    });
  }
  if (userB) {
    addNotification({
      recipientUserId: userB.id,
      title: "Đổi ca thành công",
      message: "Quản lý đã phê duyệt yêu cầu đổi ca. Lịch làm việc của bạn đã được cập nhật.",
      type: "shift_exchange",
      link: "/employees/schedule",
    });
  }

  return updated.find((r) => r.id === requestId);
};

// Quản lý từ chối yêu cầu đổi ca
export const managerRejectExchange = (requestId, reason = "") => {
  const requests = getExchangeRequests();
  const targetReq = requests.find((r) => r.id === requestId);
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

  // Gửi thông báo từ chối cho cả 2 nhân sự
  if (targetReq) {
    const dbRej = loadDb();
    const emp1 = getEmployeeById(targetReq.requesterId);
    const emp2 = getEmployeeById(targetReq.targetEmployeeId);
    const userA = (dbRej.users || []).find((u) => u.id === emp1?.userId || u.employeeId === emp1?.id);
    const userB = (dbRej.users || []).find((u) => u.id === emp2?.userId || u.employeeId === emp2?.id);
    const rejMsg = `Quản lý từ chối yêu cầu đổi ca: ${reason || "Không phù hợp"}.`;

    if (userA) {
      addNotification({
        recipientUserId: userA.id,
        title: "Yêu cầu đổi ca bị từ chối",
        message: rejMsg,
        type: "shift_exchange",
        link: "/employees/shift-exchange",
      });
    }
    if (userB) {
      addNotification({
        recipientUserId: userB.id,
        title: "Yêu cầu đổi ca bị từ chối",
        message: rejMsg,
        type: "shift_exchange",
        link: "/employees/shift-exchange",
      });
    }
  }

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

// Tìm kiếm danh sách đồng nghiệp đủ điều kiện nhận đổi ca (US15)
export const getExchangeCandidates = (shift, currentUserId = null) => {
  const db = loadDb();
  const employees = db.employees || [];
  let curId = currentUserId;
  if (!curId) {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "null");
      curId = u?.employeeId || u?.id;
    } catch {
      // bỏ qua nếu không có localStorage
    }
  }

  const shiftRole = normalizeRoleStr(shift?.roleTag || shift?.role_tag || shift?.role?.name || shift?.role || "");
  const schedules = getSavedSchedules();

  return employees
    .filter((emp) => emp.id !== curId)
    .map((emp) => {
      let reason = "";
      const empRole = normalizeRoleStr(emp.roleTag || emp.role);
      const isActive = emp.status === "Đang làm việc";

      if (!isActive) {
        reason = `Nhân viên hiện không hoạt động (${emp.status})`;
      } else if (shiftRole && empRole !== shiftRole) {
        reason = `Không có Role_Tag phù hợp (${emp.roleTag || emp.role})`;
      } else if (shift?.dayId && shift?.shiftId) {
        const key = `${shift.shiftId}_${shift.dayId}`;
        const shiftBlock = schedules[key];
        if (shiftBlock?.assigned?.some((a) => (typeof a === "string" ? a : a?.id) === emp.id)) {
          reason = "Bị trùng với ca làm việc hiện tại";
        }
      }

      return {
        id: emp.id,
        name: emp.name,
        roleTag: emp.roleTag || emp.role,
        role_tag: emp.roleTag || emp.role,
        active: isActive,
        status: emp.status,
        eligible: !reason,
        reason,
      };
    })
    .sort((a, b) => (b.eligible ? 1 : 0) - (a.eligible ? 1 : 0));
};
