import httpClient from "./httpClient.js";
import { leaveMock, initialData, db, openShiftMock } from "./adapters/index.js";
import { getNow } from "../utils/dateUtils.js";
import { getCurrentUser } from "./authService.js";

const getSavedLeaveRequests = (...args) => (leaveMock?.getSavedLeaveRequests ? leaveMock.getSavedLeaveRequests(...args) : []);
const saveLeaveRequests = (...args) => (leaveMock?.saveLeaveRequests ? leaveMock.saveLeaveRequests(...args) : undefined);
const getAIReplacementCandidates = (...args) => (leaveMock?.getAIReplacementCandidates ? leaveMock.getAIReplacementCandidates(...args) : []);
const initialLeaveRequests = leaveMock?.initialLeaveRequests || [];

const buildInitialLeaveRequests = (...args) => (initialData?.buildInitialLeaveRequests ? initialData.buildInitialLeaveRequests(...args) : []);

const loadDb = (...args) => (db?.loadDb ? db.loadDb(...args) : {});
const getSavedSchedules = (...args) => (db?.getSavedSchedules ? db.getSavedSchedules(...args) : {});
const saveSchedules = (...args) => (db?.saveSchedules ? db.saveSchedules(...args) : undefined);
const syncAttendanceLeave = (...args) => (db?.syncAttendanceLeave ? db.syncAttendanceLeave(...args) : undefined);
const syncAttendanceExchange = (...args) => (db?.syncAttendanceExchange ? db.syncAttendanceExchange(...args) : undefined);
const isPeriodLocked = (...args) => (db?.isPeriodLocked ? db.isPeriodLocked(...args) : false);
const hasShiftStarted = (...args) => (db?.hasShiftStarted ? db.hasShiftStarted(...args) : false);
const dbSubscribe = (listener) => (db?.subscribe ? db.subscribe(listener) : () => {});
const addNotification = (...args) => (db?.addNotification ? db.addNotification(...args) : undefined);

const getOpenShifts = (...args) => (openShiftMock?.getOpenShifts ? openShiftMock.getOpenShifts(...args) : []);
const saveOpenShifts = (...args) => (openShiftMock?.saveOpenShifts ? openShiftMock.saveOpenShifts(...args) : undefined);

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR08 - Quản lý đơn xin nghỉ (Manager & Staff)
//
// Vòng đời của một đơn:
//
//   pending ──duyệt──▶ approved ──gửi đề nghị──▶ replacement_pending ──người thay nhận──▶ replacement_confirmed
//      │                  │  ▲                          │
//      │                  │  └──người thay từ chối / đổi người──┘
//      │                  └──tạo ca trực mở (vẫn là approved, openShiftCreated = true)
//      └──từ chối──▶ rejected   (kết thúc, không bố trí người thay nữa)
//
// Mỗi thao tác chỉ hợp lệ ở một số trạng thái nhất định (bảng ALLOWED bên dưới).

const ALLOWED = {
  approve: ["pending"],
  reject: ["pending"],
  requestReplacement: ["approved"],
  respond: ["replacement_pending"],
  cancelRequest: ["replacement_pending"],
  openShift: ["approved"],
};

const NO_REPLACEMENT = {
  replacementId: null,
  replacementName: null,
  replacementRole: null,
  replacementRequestedAt: null,
  replacementAssignedAt: null,
};

const now = () =>
  `${getNow().toLocaleDateString("vi-VN")} ${getNow().toLocaleTimeString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
  })}`;

// Lỗi nghiệp vụ: giao diện hiển thị nguyên văn câu này cho người dùng.
const businessError = (message) => Object.assign(new Error(message), { business: true });

// Kiểm tra đơn có đang ở trạng thái cho phép thao tác không, rồi ghi thay đổi và trả về đơn mới.
function transition(id, action, patch) {
  const list = getSavedLeaveRequests();
  const req = list.find((r) => r.id === id);
  if (!req) throw businessError("Không tìm thấy đơn xin nghỉ.");
  if (!ALLOWED[action].includes(req.status)) {
    throw businessError(
      req.status === "rejected"
        ? "Đơn này đã bị từ chối nên không thể xử lý tiếp."
        : "Trạng thái đơn đã thay đổi, vui lòng tải lại danh sách."
    );
  }
  const next = { ...req, ...patch(req) };
  saveLeaveRequests(list.map((r) => (r.id === id ? next : r)));
  return next;
}

export async function getLeaveRequests(params) {
  if (USE_MOCK) {
    let list = getSavedLeaveRequests();
    if (params?.status && params.status !== "all") list = list.filter((r) => r.status === params.status);
    if (params?.employeeId && params.employeeId !== "all")
      list = list.filter((r) => r.employeeId === params.employeeId);
    return list;
  }
  const res = await httpClient.get("/leave", { params });
  return res.data;
}

export async function submitLeave(data) {
  if (USE_MOCK) {
    if (data.isoDate && isPeriodLocked(data.isoDate)) {
      throw businessError("Ca xin nghỉ thuộc kỳ lương đã chốt sổ, không thể gửi đơn xin nghỉ!");
    }
    const list = getSavedLeaveRequests();
    const newReq = {
      id: `LV-2026-${String(list.length + 1).padStart(3, "0")}`,
      status: "pending",
      createdAt: now(),
      managerNote: "",
      openShiftCreated: false,
      declinedIds: [],
      ...NO_REPLACEMENT,
      ...data,
    };
    saveLeaveRequests([newReq, ...list]);

    // Gửi thông báo đến Quản lý
    const dbInst = loadDb();
    const emp = (dbInst?.employees || []).find((e) => e.id === data.employeeId);
    if (emp) {
      addNotification({
        recipientUserId: "manager",
        title: "Đơn xin nghỉ phép mới",
        message: `Nhân viên ${emp.name} đã nộp đơn xin nghỉ phép ngày ${data.date || data.isoDate}.`,
        type: "leave_submitted",
        link: "/manager/leave",
      });
    }

    return newReq;
  }
  const res = await httpClient.post("/leave", data);
  return res.data;
}

export const createLeaveRequest = submitLeave;

export async function getReplacementSuggestions(id) {
  if (USE_MOCK) {
    const item = getSavedLeaveRequests().find((r) => r.id === id);
    if (!item) throw businessError("Không tìm thấy đơn xin nghỉ.");
    return getAIReplacementCandidates(item);
  }
  const res = await httpClient.get(`/leave/${id}/suggestions`);
  return res.data;
}

// Quản lý duyệt đơn: pending -> approved
export async function approveLeave(id, managerNote = "") {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền phê duyệt đơn nghỉ phép.");
  }
  if (USE_MOCK) {
    const list = getSavedLeaveRequests();
    const target = list.find((r) => r.id === id);
    if (!target) throw businessError("Không tìm thấy đơn xin nghỉ.");

    // 1. Chặn duyệt khi kỳ lương đã chốt sổ
    if (isPeriodLocked(target.isoDate)) {
      throw businessError("Ca xin nghỉ thuộc kỳ lương đã chốt sổ, không thể duyệt nghỉ phép!");
    }

    // 2. Chặn duyệt khi ca đã bắt đầu
    const shiftDefsMap = { morning: "06:00", afternoon: "12:00", evening: "17:00" };
    const startTime = target.shiftTime?.split("-")[0]?.trim() || shiftDefsMap[target.shiftId] || "06:00";
    if (hasShiftStarted(target.isoDate, startTime)) {
      throw businessError("Ca làm việc đã bắt đầu hoặc đã qua, không thể duyệt nghỉ phép!");
    }

    // 3. Chặn duyệt khi đã có dữ liệu check-in
    const db = loadDb();
    const shiftNamesMap = { morning: "Sáng", afternoon: "Chiều", evening: "Tối" };
    const expectedName = shiftNamesMap[target.shiftId] || target.shiftName;
    const attRec = (db.attendance || []).find(
      (a) =>
        a.employeeId === target.employeeId &&
        a.iso === target.isoDate &&
        (!expectedName || a.shiftName.includes(expectedName) || (target.shiftName && a.shiftName.includes(target.shiftName))) &&
        a.checkInMin != null
    );
    if (attRec) {
      throw businessError("Nhân viên đã chấm công (check-in) cho ca này, không thể duyệt nghỉ phép!");
    }

    const next = transition(id, "approve", () => ({
      status: "approved",
      managerNote: managerNote || "Đã duyệt đơn nghỉ.",
    }));

    // K7: Đồng bộ vào db.schedules (gỡ người xin nghỉ khỏi ca)
    const schedules = getSavedSchedules();
    if (next.shiftId && schedules) {
      const day = new Date(next.isoDate);
      const dayIndex = (day.getDay() + 6) % 7;
      const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
      const dayKey = dayKeys[dayIndex];
      if (dayKey) {
        const shiftKey = `${next.shiftId}_${dayKey}`;
        if (schedules[shiftKey]) {
          schedules[shiftKey].assigned = (schedules[shiftKey].assigned || []).filter(
            (e) => (typeof e === "string" ? e : e?.id) !== next.employeeId
          );
          saveSchedules(schedules);
        }
      }
    }

    // K7: Đồng bộ vào db.attendance (onLeave: true)
    syncAttendanceLeave({
      employeeId: next.employeeId,
      isoDate: next.isoDate,
      shiftId: next.shiftId,
      shiftName: next.shiftName,
      leaveType: next.leaveType,
      leaveId: next.id,
      isApproved: true,
    });

    // Gửi thông báo đến Nhân viên xin nghỉ
    const dbInst = loadDb();
    const emp = (dbInst?.employees || []).find((e) => e.id === next.employeeId);
    const user = (dbInst?.users || []).find((u) => u.id === emp?.userId || u.employeeId === next.employeeId);
    if (user) {
      addNotification({
        recipientUserId: user.id,
        title: "Đơn nghỉ phép đã được duyệt",
        message: `Đơn xin nghỉ phép ngày ${next.date || next.isoDate} của bạn đã được Quản lý phê duyệt.`,
        type: "leave_approved",
        link: "/employees/leave",
      });
    }

    return next;
  }
  const res = await httpClient.post(`/leave/${id}/approve`, { managerNote });
  return res.data;
}

// Quản lý từ chối đơn: pending -> rejected. Bắt buộc có lý do để báo cho nhân viên.
export async function rejectLeave(id, managerNote = "") {
  const u = getCurrentUser();
  if (u && u.role !== "manager") {
    throw businessError("Chỉ Quản lý mới có quyền từ chối đơn nghỉ phép.");
  }
  if (!managerNote.trim()) throw businessError("Vui lòng nhập lý do từ chối.");
  if (USE_MOCK) {
    const next = transition(id, "reject", () => ({ status: "rejected", managerNote: managerNote.trim() }));
    const dbInst = loadDb();
    const emp = (dbInst?.employees || []).find((e) => e.id === next.employeeId);
    const user = (dbInst?.users || []).find((u) => u.id === emp?.userId || u.employeeId === next.employeeId);
    if (user) {
      addNotification({
        recipientUserId: user.id,
        title: "Đơn nghỉ phép bị từ chối",
        message: `Đơn xin nghỉ phép ngày ${next.date || next.isoDate} của bạn đã bị từ chối: ${managerNote.trim()}.`,
        type: "leave_rejected",
        link: "/employees/leave",
      });
    }
    return next;
  }
  const res = await httpClient.post(`/leave/${id}/reject`, { managerNote });
  return res.data;
}

// Quản lý chọn người thay: approved -> replacement_pending.
// Mới chỉ là gửi đề nghị; chưa tính là có người thay cho tới khi người đó nhận ca.
export async function requestReplacement(id, { replacementId, replacementName, replacementRole }) {
  if (USE_MOCK) {
    return transition(id, "requestReplacement", (r) => {
      if (r.openShiftCreated) throw businessError("Ca trực mở đã được đăng, không thể chỉ định người thay trực tiếp.");
      return {
        status: "replacement_pending",
        replacementId,
        replacementName,
        replacementRole,
        replacementRequestedAt: now(),
        replacementAssignedAt: null,
        managerNote: `Đã gửi đề nghị nhận ca cho ${replacementName}, đang chờ xác nhận.`,
      };
    });
  }
  const res = await httpClient.post(`/leave/${id}/replacement`, { replacementId });
  return res.data;
}

// Gợi ý người thay thế (dùng thuật toán nội bộ ở mock; khi có backend sẽ là endpoint riêng)
export async function getReplacementCandidates(id) {
  if (USE_MOCK) {
    const list = getSavedLeaveRequests();
    const req = list.find((r) => r.id === id);
    if (!req) throw businessError("Không tìm thấy đơn xin nghỉ.");
    return getAIReplacementCandidates(req);
  }
  const res = await httpClient.get(`/leave/${id}/replacement-candidates`);
  return res.data;
}

export async function suggestReplacement(id, candidate) {
  return requestReplacement(id, candidate);
}

// Người thay phản hồi đề nghị.
//   nhận ca   -> replacement_confirmed
//   từ chối   -> quay lại approved, ghi nhớ để không gợi ý lại người này cho đơn này
export async function respondReplacement(id, accepted) {
  if (USE_MOCK) {
    const res = transition(id, "respond", (r) =>
      accepted
        ? {
            status: "replacement_confirmed",
            replacementAssignedAt: now(),
            managerNote: `${r.replacementName} đã xác nhận nhận ca thay.`,
          }
        : {
            status: "approved",
            ...NO_REPLACEMENT,
            declinedIds: [...(r.declinedIds ?? []), r.replacementId],
            managerNote: `${r.replacementName} từ chối nhận ca. Hãy chọn người khác hoặc tạo ca trực mở.`,
          }
    );

    if (accepted && res.replacementId) {
      // K7: Đồng bộ người nhận ca thay vào db.schedules
      const schedules = getSavedSchedules();
      if (res.shiftId && schedules) {
        const day = new Date(res.isoDate);
        const dayIndex = (day.getDay() + 6) % 7;
        const dayKeys = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
        const dayKey = dayKeys[dayIndex];
        if (dayKey) {
          const shiftKey = `${res.shiftId}_${dayKey}`;
          if (schedules[shiftKey]) {
            const assigned = schedules[shiftKey].assigned || [];
            if (!assigned.includes(res.replacementId)) {
              schedules[shiftKey].assigned = [...assigned, res.replacementId];
              saveSchedules(schedules);
            }
          }
        }
      }

      // K7: Đồng bộ vào db.attendance dạng cover
      syncAttendanceExchange({
        reqId: res.id,
        requesterId: res.employeeId,
        targetEmployeeId: res.replacementId,
        requesterShift: {
          isoDate: res.isoDate,
          shiftName: res.shiftName,
        },
        exchangeType: "cover",
      });
    }

    return res;
  }
  const res = await httpClient.post(`/leave/${id}/replacement/respond`, { accepted });
  return res.data;
}

// Quản lý rút đề nghị để đổi người: replacement_pending -> approved
export async function cancelReplacementRequest(id) {
  if (USE_MOCK) {
    return transition(id, "cancelRequest", (r) => ({
      status: "approved",
      ...NO_REPLACEMENT,
      managerNote: `Đã rút đề nghị gửi cho ${r.replacementName}.`,
    }));
  }
  const res = await httpClient.post(`/leave/${id}/replacement/cancel`);
  return res.data;
}

// Đăng ca trực mở để cả đội cùng nhận: chỉ khi đơn đã duyệt và chưa có đề nghị nào đang chờ.
export async function createOpenShiftFromLeave(id) {
  if (USE_MOCK) {
    const list = getSavedLeaveRequests();
    const target = list.find((r) => r.id === id);
    if (!target) throw businessError("Không tìm thấy đơn xin nghỉ.");

    // K7: Tạo bản ghi thật trong kho ca trực mở db.openShifts
    const openShifts = getOpenShifts();
    const newOsId = `OS${String(Math.max(0, ...openShifts.map((s) => Number(s.id.slice(2)))) + 1).padStart(3, "0")}`;
    const newOpenShift = {
      id: newOsId,
      date: target.isoDate,
      shiftCode: target.shiftId,
      shiftName: target.shiftName,
      startTime: target.shiftTime?.split("-")[0]?.trim() || "06:00",
      endTime: target.shiftTime?.split("-")[1]?.trim() || "12:00",
      role: target.roleTag || "Barista",
      needed: 1,
      bonus: 50000,
      note: `Tạo từ đơn nghỉ ${target.id} (${target.reason || ""})`,
      cancelled: false,
      version: 1,
      claims: [],
      sourceLeaveId: target.id,
    };
    saveOpenShifts([newOpenShift, ...openShifts]);

    return transition(id, "openShift", (r) => ({
      openShiftCreated: true,
      openShiftId: newOsId,
      managerNote: `${r.managerNote ? `${r.managerNote} ` : ""}Đã đăng ca trực mở ${newOsId} cho cả đội.`,
    }));
  }
  const res = await httpClient.post(`/leave/${id}/open-shift`);
  return res.data;
}

export function resetMockLeaveData() {
  const fresh = buildInitialLeaveRequests(getNow());
  saveLeaveRequests(fresh);
  return fresh;
}

export const subscribeLeave = (listener) => dbSubscribe(listener);

// ---------- Thao tác bổ sung cho Staff ----------
export async function cancelLeaveRequest(id) {
  if (USE_MOCK) {
    const list = getSavedLeaveRequests();
    const target = list.find((r) => r.id === id);
    if (!target) throw businessError("Không tìm thấy đơn xin nghỉ.");
    const next = { ...target, status: "cancelled", cancelledAt: now() };
    saveLeaveRequests(list.map((r) => (r.id === id ? next : r)));
    return next;
  }
  const res = await httpClient.patch(`/leave/${id}`, { action: "cancel" });
  return res.data;
}

export async function updateLeaveStatus(id, status) {
  if (USE_MOCK) {
    const list = getSavedLeaveRequests();
    const target = list.find((r) => r.id === id);
    if (!target) throw businessError("Không tìm thấy đơn xin nghỉ.");
    const next = { ...target, status };
    saveLeaveRequests(list.map((r) => (r.id === id ? next : r)));
    return next;
  }
  const res = await httpClient.patch(`/leave/${id}`, { status });
  return res.data;
}

export const confirmReplacement = (id, data) => httpClient.post(`/leave/${id}/replacement`, data).then((response) => response.data);

export {
  getSavedLeaveRequests,
  saveLeaveRequests,
  getAIReplacementCandidates,
  initialLeaveRequests,
};
