// =============================================================================
// File: src/services/employeeService.js
// Tầng: Dịch Vụ Nhân Sự (Employee Service)
// Nhiệm vụ: Xử lý quản lý hồ sơ nhân sự, phân quyền và tài khoản (chỉ dữ liệu mẫu tại frontend)
// =============================================================================

import {
  mockEmployees,
  getEmployeeById as mockGetEmployeeById,
  getMockMyProfile,
} from "../mocks/employeeMock.js";


let localEmployees = [...mockEmployees];

/**
 * Lắng nghe thay đổi dữ liệu nhân sự (No-op sau khi gỡ db.js)
 */
export const subscribeEmployees = () => {
  return () => {};
};

/**
 * Lấy danh sách nhân viên có bộ lọc
 */
export async function list(params = {}) {
  let result = [...localEmployees];
  if (params.status && params.status !== "all") {
    result = result.filter((e) => e.status === params.status);
  }
  if (params.search) {
    const q = params.search.toLowerCase();
    result = result.filter(
      (e) => e.name?.toLowerCase().includes(q) || e.id?.toLowerCase().includes(q) || e.phone?.includes(q)
    );
  }
  return result;
}
export const getEmployees = list;

/**
 * Lấy chi tiết nhân viên theo ID
 */
export async function getById(id) {
  const emp = localEmployees.find((e) => e.id === id);
  return emp || mockGetEmployeeById(id) || null;
}
export const getEmployeeById = getById;

/**
 * Tạo mới nhân viên và cấp tài khoản ban đầu
 */
export async function create(data) {
  // BACKEND: Thêm nhân viên vào DB bảng employees, tạo mã NV tự động (NV00x), tạo tài khoản đăng nhập bảng users, gửi email kích hoạt
  const newEmp = {
    id: `NV${String(localEmployees.length + 1).padStart(3, "0")}`,
    name: data.name,
    email: data.email || "",
    phone: data.phone || "",
    role: data.role || "Nhân viên",
    roleTag: data.roleTag || "Phục vụ",
    status: data.status || "Đang làm việc",
    joinDate: data.joinDate || new Date().toISOString().slice(0, 10),
    contractType: data.contractType || "Full-time",
    hourlyRate: Number(data.hourlyRate) || 25000,
    avatar: data.avatar || "",
  };
  localEmployees = [newEmp, ...localEmployees];
  return newEmp;
}
export const createEmployee = create;

/**
 * Cập nhật thông tin nhân viên
 */
export async function update(id, data) {
  // BACKEND: Cập nhật thông tin nhân viên vào bảng employees và đồng bộ thông tin tài khoản bảng users
  localEmployees = localEmployees.map((e) => (e.id === id ? { ...e, ...data } : e));
  return localEmployees.find((e) => e.id === id) || { id, ...data };
}
export const updateEmployee = update;

/**
 * Cập nhật trạng thái nhân viên ("Đang làm việc", "Nghỉ phép", "Nghỉ việc")
 */
export async function setStatus(id, status) {
  // BACKEND: Cập nhật trạng thái nhân viên (active/on_leave/resigned), nếu Nghỉ việc thì vô hiệu hóa tài khoản và gỡ khỏi lịch tương lai
  localEmployees = localEmployees.map((e) => (e.id === id ? { ...e, status } : e));
  return { id, status };
}
export const setEmployeeStatus = setStatus;

/**
 * Đặt lại mật khẩu nhân viên
 */
export async function resetPassword(id, newPassword) {
  // BACKEND: Đặt lại mật khẩu nhân viên, băm bcrypt và lưu vào bảng users, gửi email thông báo mật khẩu mới
  return { success: true, message: "Đặt lại mật khẩu thành công", id, newPassword };
}

/**
 * Khóa / Mở khóa tài khoản nhân viên
 */
export async function lockEmployee(id, data) {
  // BACKEND: Khóa hoặc mở khóa tài khoản người dùng
  const isLocked = Boolean(data?.locked);
  const status = isLocked ? "Nghỉ việc" : "Đang làm việc";
  return setStatus(id, status);
}

/**
 * Thống kê số lượng nhân viên toàn hệ thống: { total, active, onLeave, resigned }
 */
export async function getEmployeeCounts() {
  const total = localEmployees.length;
  const active = localEmployees.filter((e) => e.status === "Đang làm việc").length;
  const onLeave = localEmployees.filter((e) => e.status === "Nghỉ phép").length;
  const resigned = localEmployees.filter((e) => e.status === "Nghỉ việc").length;
  return { total, active, onLeave, resigned };
}

/**
 * Lấy hồ sơ cá nhân của nhân viên đang đăng nhập
 */
export async function getMyProfile(userOrParams) {
  return getMockMyProfile(userOrParams) || localEmployees[0];
}

/**
 * Cập nhật hồ sơ cá nhân
 */
export async function updateMyProfile(data, user) {
  // BACKEND: Cập nhật thông tin hồ sơ cá nhân của nhân viên vào DB (chỉ các trường cho phép như số điện thoại, ảnh đại diện, địa chỉ)
  const id = user?.employeeId || user?.id || localEmployees[0]?.id;
  localEmployees = localEmployees.map((e) => (e.id === id ? { ...e, ...data } : e));
  return { id, ...data };
}

export default {
  list,
  getEmployees,
  getById,
  getEmployeeById,
  create,
  createEmployee,
  update,
  updateEmployee,
  setStatus,
  setEmployeeStatus,
  resetPassword,
  lockEmployee,
  getEmployeeCounts,
  getMyProfile,
  updateMyProfile,
  subscribeEmployees,
};
