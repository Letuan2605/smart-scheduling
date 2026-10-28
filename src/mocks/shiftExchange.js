import { getMockMySchedule } from "./mySchedule.js";

const REQUESTS_KEY = "smart-scheduling.mock-shift-exchange.v1";
const NOTIFICATIONS_KEY = "smart-scheduling.mock-notifications.v1";
const MIN_REST_HOURS = 11;
const MAX_WEEKLY_HOURS = 40;

function currentUser() {
  try {
    return JSON.parse(localStorage.getItem("user") || "null") ?? {};
  } catch {
    return {};
  }
}

function userEmail(user = currentUser()) {
  return user.email || `staff-${user.id ?? "mock"}@smart-scheduling.local`;
}

function isoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function normalizeRole(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function makeDateTime(date, time) {
  const [hour = 0, minute = 0] = String(time || "00:00").slice(0, 5).split(":").map(Number);
  const result = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  result.setHours(hour, minute, 0, 0);
  return result;
}

function shiftEnd(shift) {
  const end = makeDateTime(shift.date, shift.end_time ?? shift.endTime);
  const start = makeDateTime(shift.date, shift.start_time ?? shift.startTime);
  if (end <= start) end.setDate(end.getDate() + 1);
  return end;
}

function readRequests() {
  try {
    const value = JSON.parse(localStorage.getItem(REQUESTS_KEY) || "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeRequests(requests) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

function notify(notification) {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTIFICATIONS_KEY) || "[]");
    const list = Array.isArray(saved) ? saved : [];
    list.unshift({ id: `exchange-notice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, created_at: new Date().toISOString(), read: false, ...notification });
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  } catch {
    // Request state remains available if mock notifications cannot be stored.
  }
}

function getDemoCandidates(shift) {
  const wantedRole = normalizeRole(shift.roleTag ?? shift.role_tag);
  const candidates = [
    { id: "staff-dung", name: "Trần Thị Dung", role_tag: "Phục vụ", active: true, mockIssue: "" },
    { id: "staff-cuong", name: "Lê Minh Cường", role_tag: "Pha chế", active: true, mockIssue: "role" },
    { id: "staff-huong", name: "Phạm Thị Hương", role_tag: "Phục vụ", active: true, mockIssue: "overlap" },
    { id: "staff-nam", name: "Nguyễn Hoàng Nam", role_tag: "Phục vụ", active: true, mockIssue: "rest" },
    { id: "staff-linh", name: "Đỗ Ngọc Linh", role_tag: "Phục vụ", active: true, mockIssue: "max_hours" },
    { id: "staff-anh", name: "Vũ Mai Anh", role_tag: "Phục vụ", active: false, mockIssue: "inactive" },
  ];

  return candidates.map((candidate) => {
    let reason = "";
    if (!candidate.active) reason = "Nhân viên không còn hoạt động";
    else if (normalizeRole(candidate.role_tag) !== wantedRole) reason = "Không có Role_Tag phù hợp với ca này";
    else if (candidate.mockIssue === "overlap") reason = "Bị trùng với một ca đã được phân công";
    else if (candidate.mockIssue === "rest") reason = `Không đủ ${MIN_REST_HOURS} giờ nghỉ giữa hai ca`;
    else if (candidate.mockIssue === "max_hours") reason = `Vượt quá ${MAX_WEEKLY_HOURS} giờ làm việc trong tuần`;

    return {
      id: candidate.id,
      name: candidate.name,
      role_tag: candidate.role_tag,
      active: candidate.active,
      eligible: !reason,
      reason,
      // These fields let the mock validate the request again at submit time.
      mockIssue: candidate.mockIssue,
    };
  });
}

function getOwnShiftsAround(date) {
  const target = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  const monday = new Date(target);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  const weekStart = isoDate(monday);
  const shifts = [];
  for (let offset = -7; offset <= 14; offset += 7) {
    const mondayDate = new Date(`${weekStart}T00:00:00`);
    mondayDate.setDate(mondayDate.getDate() + offset);
    const response = getMockMySchedule({ week_start: isoDate(mondayDate), view: "official" });
    if (response.official_published) shifts.push(...response.shifts);
  }
  return shifts;
}

function getIncomingConflict(shift, request) {
  if (!request.demo_seed) {
    const candidate = getDemoCandidates(shift).find((item) => String(item.id) === String(request.recipient_id));
    if (!candidate || !candidate.active) return "đồng nghiệp không còn hoạt động";
    if (normalizeRole(candidate.role_tag) !== normalizeRole(shift.role_tag)) return "đồng nghiệp này không có Role_Tag phù hợp với ca này";
    if (candidate.mockIssue === "overlap") return "ca bị trùng với lịch làm việc hiện tại";
    if (candidate.mockIssue === "rest") return `không đủ ${MIN_REST_HOURS} giờ nghỉ giữa hai ca`;
    if (candidate.mockIssue === "max_hours") return `vượt quá ${MAX_WEEKLY_HOURS} giờ làm việc trong tuần`;
    return "";
  }

  const ownShifts = getOwnShiftsAround(shift.date);
  const proposedStart = makeDateTime(shift.date, shift.start_time);
  const proposedEnd = shiftEnd(shift);

  for (const own of ownShifts) {
    const ownStart = makeDateTime(own.date, own.start_time);
    const ownEnd = shiftEnd(own);
    if (proposedStart < ownEnd && proposedEnd > ownStart) return "ca bị trùng với lịch làm việc hiện tại";
    const gapBefore = (proposedStart - ownEnd) / 3600000;
    const gapAfter = (ownStart - proposedEnd) / 3600000;
    if ((gapBefore >= 0 && gapBefore < MIN_REST_HOURS) || (gapAfter >= 0 && gapAfter < MIN_REST_HOURS)) {
      return `không đủ ${MIN_REST_HOURS} giờ nghỉ giữa hai ca`;
    }
  }

  const weekStart = new Date(`${String(shift.date).slice(0, 10)}T00:00:00`);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);
  const scheduledHours = ownShifts
    .filter((own) => {
      const date = new Date(`${String(own.date).slice(0, 10)}T00:00:00`);
      return date >= weekStart && date < weekEnd;
    })
    .reduce((total, own) => total + Math.max(0, (shiftEnd(own) - makeDateTime(own.date, own.start_time)) / 3600000), 0);
  const proposedHours = Math.max(0, (proposedEnd - proposedStart) / 3600000);
  if (scheduledHours + proposedHours > MAX_WEEKLY_HOURS) return `vượt quá ${MAX_WEEKLY_HOURS} giờ làm việc trong tuần`;
  return "";
}

function expireRequests(requests) {
  let changed = false;
  const now = new Date();
  const next = requests.map((request) => {
    if (request.status !== "pending_employee") return request;
    const startsAt = makeDateTime(request.shift.date, request.shift.start_time);
    if (startsAt > now) return request;
    changed = true;
    notify({
      recipient_email: request.sender_email,
      type: "shift_exchange_expired",
      title: "Yêu cầu đổi ca đã hết hạn",
      message: "Yêu cầu đổi ca của bạn chưa được đồng nghiệp phản hồi trước giờ bắt đầu ca.",
      target_url: "/employees/shift-exchange?tab=requests",
    });
    return { ...request, status: "expired", updated_at: now.toISOString() };
  });
  if (changed) writeRequests(next);
  return next;
}

function seedIncomingRequest() {
  const user = currentUser();
  const email = userEmail(user);
  let requests = readRequests();
  const alreadySeeded = requests.some((request) => request.demo_seed && request.recipient_email === email);
  if (alreadySeeded) return requests;

  const future = new Date();
  future.setDate(future.getDate() + 3);
  const date = isoDate(future);
  const request = {
    id: `demo-incoming-${email}`,
    sender_id: "staff-demo-sender",
    sender_name: "Trần Thị Bích",
    sender_email: "bich@smart-scheduling.local",
    recipient_id: user.id ?? "staff",
    recipient_name: user.name ?? "Staff (mock)",
    recipient_email: email,
    shift: {
      id: `demo-incoming-shift-${date}`,
      date,
      shift_name: "Chiều",
      start_time: "14:00",
      end_time: "20:00",
      role_tag: "Phục vụ",
    },
    note: "Mình có việc gia đình, bạn hỗ trợ nhận ca này giúp mình nhé.",
    status: "pending_employee",
    sent_at: new Date().toISOString(),
    demo_seed: true,
  };
  requests = [...requests, request];
  writeRequests(requests);
  return requests;
}

export function getMockExchangeCandidates(shift) {
  return getDemoCandidates(shift);
}

export function getMockExchangeRequests(params = {}) {
  const user = currentUser();
  const email = userEmail(user);
  let requests = seedIncomingRequest();
  requests = expireRequests(requests);
  const sent = requests.filter((request) => request.sender_email === email);
  const received = requests.filter((request) => request.recipient_email === email);

  if (params.direction === "sent") return sent;
  if (params.direction === "received") return received;
  return { sent, received };
}

export function createMockExchangeRequest(data) {
  const user = currentUser();
  const candidates = getDemoCandidates(data.shift);
  const candidate = candidates.find((item) => String(item.id) === String(data.recipient_id));
  if (!candidate) throw new Error("Vui lòng chọn đồng nghiệp nhận ca.");
  if (normalizeRole(candidate.role_tag) !== normalizeRole(data.shift.roleTag ?? data.shift.role_tag)) {
    throw new Error("Đồng nghiệp này không có Role_Tag phù hợp với ca này");
  }
  if (!candidate.active) throw new Error("Đồng nghiệp này hiện không hoạt động.");
  if (candidate.mockIssue === "overlap") throw new Error("Bạn không thể gửi yêu cầu: đồng nghiệp bị trùng ca.");
  if (candidate.mockIssue === "rest") throw new Error(`Bạn không thể gửi yêu cầu: đồng nghiệp không đủ ${MIN_REST_HOURS} giờ nghỉ.`);
  if (candidate.mockIssue === "max_hours") throw new Error(`Bạn không thể gửi yêu cầu: đồng nghiệp vượt quá ${MAX_WEEKLY_HOURS} giờ làm việc trong tuần.`);

  const requests = readRequests();
  const duplicate = requests.some((request) =>
    request.sender_email === userEmail(user)
    && String(request.shift?.id) === String(data.shift.id)
    && ["pending_employee", "pending_manager", "approved"].includes(request.status),
  );
  if (duplicate) throw new Error("Bạn đã có yêu cầu đổi ca cho ca này.");

  const request = {
    id: `exchange-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    sender_id: user.id ?? "staff",
    sender_name: user.name ?? "Staff (mock)",
    sender_email: userEmail(user),
    recipient_id: candidate.id,
    recipient_name: candidate.name,
    recipient_email: `${candidate.id}@smart-scheduling.local`,
    shift: {
      id: data.shift.id,
      date: String(data.shift.date).slice(0, 10),
      shift_name: data.shift.shiftName ?? data.shift.shift_name ?? "Ca làm việc",
      start_time: data.shift.startTime ?? data.shift.start_time,
      end_time: data.shift.endTime ?? data.shift.end_time,
      role_tag: data.shift.roleTag ?? data.shift.role_tag,
    },
    note: String(data.note ?? "").slice(0, 200),
    status: "pending_employee",
    sent_at: new Date().toISOString(),
  };
  writeRequests([...requests, request]);
  notify({
    recipient_email: request.recipient_email,
    type: "shift_exchange_request",
    title: "Bạn có yêu cầu đổi ca mới",
    message: `${request.sender_name} nhờ bạn nhận ${request.shift.shift_name} ngày ${request.shift.date}.`,
    target_url: "/employees/shift-exchange?tab=requests",
  });
  return request;
}

export function updateMockExchangeRequest(id, data) {
  const user = currentUser();
  const requests = expireRequests(readRequests());
  const index = requests.findIndex((request) => String(request.id) === String(id));
  if (index < 0) throw new Error("Không tìm thấy yêu cầu đổi ca.");
  const request = requests[index];
  const now = new Date().toISOString();

  if (data.action === "cancel") {
    if (request.sender_email !== userEmail(user)) throw new Error("Bạn chỉ có thể hủy yêu cầu của mình.");
    if (!["pending_employee", "pending_manager"].includes(request.status)) throw new Error("Yêu cầu này không thể hủy ở trạng thái hiện tại.");
    requests[index] = { ...request, status: "cancelled", updated_at: now };
  } else {
    if (request.recipient_email !== userEmail(user)) throw new Error("Bạn không có quyền phản hồi yêu cầu này.");
    if (request.status !== "pending_employee") throw new Error("Yêu cầu này đã được phản hồi hoặc hết hạn.");
    if (data.action === "accept") {
      const conflict = getIncomingConflict(request.shift, request);
      if (conflict) throw new Error(`Bạn không thể nhận ca này: ${conflict}`);
      requests[index] = { ...request, status: "pending_manager", responded_at: now };
      notify({
        recipient_role: "manager",
        type: "shift_exchange_manager_review",
        title: "Yêu cầu đổi ca cần Manager duyệt",
        message: `${request.recipient_name} đã đồng ý nhận ca của ${request.sender_name}.`,
        target_url: "/manager/shift-exchange",
      });
    } else if (data.action === "decline") {
      requests[index] = { ...request, status: "declined", response_reason: String(data.reason ?? "").slice(0, 200), responded_at: now };
      notify({
        recipient_email: request.sender_email,
        type: "shift_exchange_declined",
        title: "Đồng nghiệp đã từ chối yêu cầu đổi ca",
        message: `${request.recipient_name} không thể nhận ca bạn gửi.`,
        target_url: "/employees/shift-exchange?tab=requests",
      });
    } else {
      throw new Error("Phản hồi không hợp lệ.");
    }
  }

  writeRequests(requests);
  return requests[index];
}
