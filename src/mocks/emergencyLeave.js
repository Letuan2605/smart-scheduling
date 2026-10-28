const REQUESTS_KEY = "smart-scheduling.mock-emergency-leave.v1";
const NOTIFICATIONS_KEY = "smart-scheduling.mock-notifications.v1";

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
    list.unshift({
      id: `leave-notice-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      created_at: new Date().toISOString(),
      read: false,
      ...notification,
    });
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(list));
  } catch {
    // Request data remains saved independently of notifications.
  }
}

function startOf(shift) {
  const date = String(shift.date ?? shift.shift_date ?? "").slice(0, 10);
  const time = String(shift.start_time ?? shift.startTime ?? "00:00").slice(0, 5);
  return new Date(`${date}T${time}:00`);
}

export function getMockLeaveRequests() {
  const user = currentUser();
  const requests = readRequests();
  if (user.role === "manager") return requests.sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
  return requests
    .filter((request) => request.employee_email === userEmail(user))
    .sort((a, b) => new Date(b.submitted_at) - new Date(a.submitted_at));
}

export function createMockLeaveRequest(data) {
  const user = currentUser();
  const shift = data.shift;
  if (!shift?.id) throw new Error("Vui lòng chọn ca làm việc.");
  if (!String(data.reason ?? "").trim()) throw new Error("Vui lòng nhập lý do nghỉ.");
  if (startOf(shift) <= new Date()) throw new Error("Không thể gửi yêu cầu cho ca đã bắt đầu hoặc đã kết thúc.");

  const requests = readRequests();
  const duplicate = requests.some((request) =>
    request.employee_email === userEmail(user)
    && String(request.shift_id) === String(shift.id)
    && ["pending_approval", "pending", "approved", "replacement_confirmed"].includes(request.status),
  );
  if (duplicate) throw new Error("Ca này đã có yêu cầu nghỉ đang chờ xử lý.");

  const request = {
    id: `leave-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    employee_id: user.id ?? "staff",
    employee_name: user.name ?? "Staff (mock)",
    employee_email: userEmail(user),
    shift_id: shift.id,
    shift: {
      id: shift.id,
      date: String(shift.date).slice(0, 10),
      shift_name: shift.shiftName ?? shift.shift_name ?? "Ca làm việc",
      start_time: shift.startTime ?? shift.start_time,
      end_time: shift.endTime ?? shift.end_time,
      role_tag: shift.roleTag ?? shift.role_tag,
    },
    reason: String(data.reason).trim(),
    status: "pending_approval",
    submitted_at: new Date().toISOString(),
  };
  writeRequests([...requests, request]);
  notify({
    recipient_role: "manager",
    type: "emergency_leave_request",
    title: "Có yêu cầu nghỉ đột xuất mới",
    message: `${request.employee_name} xin nghỉ ca ${request.shift.shift_name} ngày ${request.shift.date}.`,
    target_url: "/manager/leave",
  });
  return request;
}

export function updateMockLeaveRequest(id, data) {
  const user = currentUser();
  const requests = readRequests();
  const index = requests.findIndex((request) => String(request.id) === String(id));
  if (index < 0) throw new Error("Không tìm thấy yêu cầu nghỉ.");
  const request = requests[index];
  const updatedAt = new Date().toISOString();

  if (data.action === "cancel") {
    if (request.employee_email !== userEmail(user)) throw new Error("Bạn chỉ có thể hủy yêu cầu nghỉ của mình.");
    if (request.status !== "pending_approval") throw new Error("Chỉ có thể hủy yêu cầu đang chờ Manager duyệt.");
    requests[index] = { ...request, status: "cancelled", updated_at: updatedAt };
    writeRequests(requests);
    return requests[index];
  }

  if (user.role !== "manager") throw new Error("Bạn không có quyền xử lý yêu cầu nghỉ này.");
  const validStatuses = ["approved", "replacement_confirmed", "rejected"];
  if (!validStatuses.includes(data.status)) throw new Error("Trạng thái xử lý không hợp lệ.");
  requests[index] = { ...request, status: data.status, updated_at: updatedAt };
  writeRequests(requests);
  const statusLabels = {
    approved: "Đã duyệt",
    replacement_confirmed: "Đã xác nhận người thay",
    rejected: "Bị từ chối",
  };
  notify({
    recipient_email: request.employee_email,
    type: "emergency_leave_status",
    title: "Yêu cầu nghỉ của bạn đã được cập nhật",
    message: `Trạng thái yêu cầu nghỉ: ${statusLabels[data.status]}.`,
    target_url: "/employees/leave",
  });
  return requests[index];
}
