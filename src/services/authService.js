// =============================================================================
// File: src/services/authService.js
// Tầng: Dịch Vụ Xác Thực (Auth Service - 3-Tier Architecture)
// Nhiệm vụ: Xử lý đăng nhập, đăng xuất, đọc phiên theo tab và kiểm tra phân quyền.
// Thiết kế: Độc lập giao diện, phân phiên tab bằng sessionStorage, ủy quyền xử lý qua activeAdapter.
// =============================================================================

import activeAdapter, { ERROR_CODES, AppError } from "./adapters/index.js";
import { ROLES } from "../constants/index.js";

let inMemorySession = null;

/**
 * Đọc phiên làm việc hiện tại: ưu tiên sessionStorage của tab hiện tại,
 * fallback về localStorage nếu có bật "Ghi nhớ đăng nhập",
 * hoặc inMemorySession trong môi trường Node / kiểm thử không có Web Storage.
 * @returns {{ user: Object, token: string } | null}
 */
export function getSession() {
  try {
    // 1. Ưu tiên đọc từ sessionStorage của riêng tab hiện tại
    if (typeof sessionStorage !== "undefined") {
      const sUser = sessionStorage.getItem("user");
      const sToken = sessionStorage.getItem("token");
      if (sUser && sToken) {
        const user = JSON.parse(sUser);
        if (user && typeof user === "object") {
          return { user, token: sToken };
        }
      }
    }

    // 2. Nếu tab chưa có session, kiểm tra localStorage (do Ghi nhớ đăng nhập)
    if (typeof localStorage !== "undefined") {
      const lUser = localStorage.getItem("user");
      const lToken = localStorage.getItem("token");
      if (lUser && lToken) {
        const user = JSON.parse(lUser);
        if (user && typeof user === "object") {
          // Khởi tạo sessionStorage cho tab này để sở hữu phiên độc lập
          if (typeof sessionStorage !== "undefined") {
            sessionStorage.setItem("user", lUser);
            sessionStorage.setItem("token", lToken);
          }
          return { user, token: lToken };
        }
      }
    }

    // 3. Fallback cho môi trường test/Node
    if (inMemorySession) {
      return inMemorySession;
    }

    return null;
  } catch {
    return inMemorySession || null;
  }
}

/**
 * Lưu phiên làm việc: luôn lưu vào sessionStorage (tab này);
 * chỉ lưu localStorage khi bật rememberMe.
 */
export function saveSession(user, token, rememberMe = false) {
  inMemorySession = { user, token };

  if (typeof sessionStorage !== "undefined") {
    sessionStorage.setItem("user", JSON.stringify(user));
    sessionStorage.setItem("token", token);
  }

  if (typeof localStorage !== "undefined") {
    if (rememberMe) {
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", token);
      localStorage.setItem("rememberMe", "true");
    } else {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      localStorage.removeItem("rememberMe");
    }
  }
}

/**
 * Xóa phiên làm việc của tab hiện tại
 */
export function clearSession() {
  inMemorySession = null;
  if (typeof sessionStorage !== "undefined") {
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");
  }

  if (typeof localStorage !== "undefined") {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    localStorage.removeItem("rememberMe");
  }
}

/**
 * Lấy user đăng nhập hiện tại từ phiên
 */
export function getCurrentUser() {
  const session = getSession();
  return session?.user || null;
}

/**
 * Đăng nhập người dùng bằng email và mật khẩu.
 * @param {string} email
 * @param {string} password
 * @param {boolean} rememberMe
 * @returns {Promise<{ user: Object, token: string }>}
 */
export async function login(email, password, rememberMe = false) {
  const result = await activeAdapter.authLogin(email, password);
  if (result?.user && result?.token) {
    saveSession(result.user, result.token, rememberMe);
  }
  return result;
}

/**
 * Đăng xuất: xóa token và phiên người dùng khỏi tab hiện tại.
 * @returns {Promise<{ message: string }>}
 */
export async function logout() {
  try {
    await activeAdapter.authLogout();
  } finally {
    clearSession();
  }
  return { message: "Đã đăng xuất thành công." };
}

/**
 * Lấy phiên bất đồng bộ qua adapter (chuẩn hóa khi gọi API thật /auth/me).
 */
export async function getSessionAsync() {
  return activeAdapter.authGetSession();
}

/**
 * Kiểm tra người dùng hiện tại có vai trò yêu cầu hay không.
 * @param {string} requiredRole - "manager" hoặc "staff"
 * @returns {boolean}
 */
export function hasRole(requiredRole) {
  const user = getCurrentUser();
  if (!user) return false;
  const currentRole = user.role === "employee" ? ROLES.STAFF : user.role;
  const targetRole = requiredRole === "employee" ? ROLES.STAFF : requiredRole;
  return currentRole === targetRole;
}

/**
 * Bắt buộc người dùng phải đăng nhập, ném lỗi 401 nếu chưa
 */
export function requireAuth() {
  const user = getCurrentUser();
  if (!user) {
    throw new AppError(ERROR_CODES.UNAUTHORIZED, "Vui lòng đăng nhập để tiếp tục.", 401);
  }
  return user;
}

/**
 * Bắt buộc phải có vai trò tương ứng, ném lỗi 403 nếu sai quyền
 */
export function requireRole(requiredRole) {
  const user = requireAuth();
  const currentRole = user.role === "employee" ? ROLES.STAFF : user.role;
  const targetRole = requiredRole === "employee" ? ROLES.STAFF : requiredRole;
  if (currentRole !== targetRole) {
    throw new AppError(ERROR_CODES.FORBIDDEN, "Bạn không có quyền thực hiện thao tác này.", 403);
  }
  return user;
}

/**
 * Bắt buộc phải là Manager
 */
export function requireManager() {
  return requireRole(ROLES.MANAGER);
}

/**
 * Suy ra danh tính Staff từ phiên đăng nhập (users.id -> employees.userId / employeeId).
 * KHÔNG nhận employeeId từ giao diện gửi lên để chống mạo danh.
 */
export function resolveStaffIdentity() {
  const user = requireRole(ROLES.STAFF);
  const employeeId = user.employeeId || user.id;
  if (!employeeId) {
    throw new AppError(ERROR_CODES.FORBIDDEN, "Không tìm thấy hồ sơ nhân sự liên kết với tài khoản này.", 403);
  }
  return { user, employeeId };
}

export { ERROR_CODES, AppError };

export default {
  login,
  logout,
  getSession,
  getSessionAsync,
  saveSession,
  clearSession,
  getCurrentUser,
  hasRole,
  requireAuth,
  requireRole,
  requireManager,
  resolveStaffIdentity,
};
