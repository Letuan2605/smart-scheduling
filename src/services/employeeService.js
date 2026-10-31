// =============================================================================
// File: src/services/employeeService.js
// Tầng: Dịch Vụ Nhân Sự (Employee Service - 3-Tier Architecture)
// Nhiệm vụ: Xử lý nghiệp vụ quản lý hồ sơ nhân sự, phân quyền và tài khoản
// Thiết kế: Uỷ quyền xử lý qua activeAdapter (mockAdapter hoặc httpAdapter).
// =============================================================================

import activeAdapter, { db, profileMock } from "./adapters/index.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

/**
 * Lắng nghe thay đổi dữ liệu nhân sự (chỉ dùng cho Mock / Real-time client)
 */
export const subscribeEmployees = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

/**
 * Lấy danh sách nhân viên có bộ lọc
 */
export async function list(params = {}) {
  return activeAdapter.employeesList(params);
}
export const getEmployees = list;

/**
 * Lấy chi tiết nhân viên theo ID
 */
export async function getById(id) {
  return activeAdapter.employeeGetById(id);
}
export const getEmployeeById = getById;

/**
 * Tạo mới nhân viên và cấp tài khoản ban đầu
 */
export async function create(data) {
  return activeAdapter.employeeCreate(data);
}
export const createEmployee = create;

/**
 * Cập nhật thông tin nhân viên
 */
export async function update(id, data) {
  return activeAdapter.employeeUpdate(id, data);
}
export const updateEmployee = update;

/**
 * Cập nhật trạng thái nhân viên ("Đang làm việc", "Nghỉ phép", "Nghỉ việc")
 */
export async function setStatus(id, status) {
  return activeAdapter.employeeSetStatus(id, status);
}
export const setEmployeeStatus = setStatus;

/**
 * Đặt lại mật khẩu nhân viên
 */
export async function resetPassword(id, newPassword) {
  return activeAdapter.employeeResetPassword(id, newPassword);
}

/**
 * Khóa / Mở khóa tài khoản nhân viên (tương thích backward)
 */
export async function lockEmployee(id, data) {
  const isLocked = Boolean(data?.locked);
  const status = isLocked ? "Nghỉ việc" : "Đang làm việc";
  return activeAdapter.employeeSetStatus(id, status);
}

/**
 * Thống kê số lượng nhân viên toàn hệ thống: { total, active, onLeave, resigned }
 */
export async function getEmployeeCounts() {
  if (db?.getEmployeeCounts) return db.getEmployeeCounts();
  return { total: 0, active: 0, onLeave: 0, resigned: 0 };
}

/**
 * Lấy hồ sơ cá nhân của nhân viên đang đăng nhập
 */
export async function getMyProfile(userOrParams) {
  if (USE_MOCK) {
    if (userOrParams && (userOrParams.email || userOrParams.id || userOrParams.name)) {
      return profileMock?.getMockMyProfile ? profileMock.getMockMyProfile(userOrParams) : null;
    }
    const empList = await activeAdapter.employeesList();
    return empList[0] ?? null;
  }
  return activeAdapter.authGetSession();
}

/**
 * Cập nhật hồ sơ cá nhân
 */
export async function updateMyProfile(data, user) {
  if (USE_MOCK) {
    if (user && profileMock?.updateMockMyProfile) {
      return profileMock.updateMockMyProfile(user, data);
    }
    const empList = await activeAdapter.employeesList();
    if (empList[0]) return activeAdapter.employeeUpdate(empList[0].id, data);
    return data;
  }
  return activeAdapter.employeeUpdate(user?.id, data);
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
  subscribeEmployees,
  getMyProfile,
  updateMyProfile,
};
