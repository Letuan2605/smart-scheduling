// =============================================================================
// File: src/services/adapters/httpAdapter.js
// Tầng: Bộ Điều Hợp HTTP REST API (Sẵn sàng kết nối Backend PHP / Laravel)
// Nhiệm vụ: Giao tiếp với API qua fetch, gắn Bearer token, xử lý lỗi 401 và
// chuẩn hóa lỗi theo đúng API_CONTRACT.md
// =============================================================================

import { ERROR_CODES, AppError } from "./errors.js";

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "/api";

/**
 * Trợ giúp lấy token hiện tại
 */
function getToken() {
  try {
    return typeof localStorage !== "undefined" ? localStorage.getItem("token") : null;
  } catch {
    return null;
  }
}

/**
 * Xử lý lỗi 401: Xóa phiên và chuyển hướng về /login
 */
function handleUnauthorized() {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
    }
    if (typeof window !== "undefined" && window.location.pathname !== "/login") {
      window.location.href = "/login?expired=1";
    }
  } catch {
    /* ignore */
  }
}

/**
 * Hàm gọi API dùng chung
 */
async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(url, { ...options, headers });
  } catch (err) {
    throw new AppError(
      ERROR_CODES.NETWORK_ERROR,
      "Không thể kết nối đến máy chủ. Vui lòng kiểm tra lại kết nối mạng.",
      0,
      err
    );
  }

  let json = null;
  try {
    json = await response.json();
  } catch {
    // Không parse được json (ví dụ rỗng hoặc html lỗi)
  }

  // Xử lý mã lỗi HTTP
  if (!response.ok) {
    const errCode = json?.error?.code;
    const errMsg = json?.error?.message;

    if (response.status === 401) {
      if (errCode === ERROR_CODES.INVALID_CREDENTIALS) {
        throw new AppError(
          ERROR_CODES.INVALID_CREDENTIALS,
          errMsg || "Tài khoản hoặc mật khẩu không đúng.",
          401
        );
      }
      handleUnauthorized();
      throw new AppError(
        ERROR_CODES.UNAUTHORIZED,
        errMsg || "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
        401
      );
    }

    if (response.status === 403) {
      if (errCode === ERROR_CODES.ACCOUNT_DISABLED) {
        throw new AppError(
          ERROR_CODES.ACCOUNT_DISABLED,
          errMsg || "Tài khoản không còn hoạt động.",
          403
        );
      }
      throw new AppError(
        ERROR_CODES.FORBIDDEN,
        errMsg || "Bạn không có quyền thực hiện thao tác này.",
        403
      );
    }

    if (response.status === 409) {
      throw new AppError(
        ERROR_CODES.EMAIL_EXISTS,
        errMsg || "Email đã được sử dụng.",
        409
      );
    }

    if (response.status === 422) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        errMsg || "Dữ liệu không hợp lệ.",
        422,
        json?.error?.details
      );
    }

    if (response.status === 404) {
      throw new AppError(
        ERROR_CODES.NOT_FOUND,
        errMsg || "Không tìm thấy tài nguyên.",
        404
      );
    }

    throw new AppError(
      errCode || "API_ERROR",
      errMsg || `Lỗi máy chủ (${response.status}).`,
      response.status
    );
  }

  return json?.data !== undefined ? json.data : json;
}

export const httpAdapter = {
  // ===========================================================================
  // 1. XÁC THỰC (AUTHENTICATION)
  // ===========================================================================

  async authLogin(email, password) {
    const data = await request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email: String(email).trim(), password }),
    });

    if (typeof localStorage !== "undefined" && data?.user && data?.token) {
      localStorage.setItem("user", JSON.stringify(data.user));
      localStorage.setItem("token", data.token);
    }
    return data;
  },

  async authLogout() {
    try {
      await request("/auth/logout", { method: "POST" });
    } finally {
      if (typeof localStorage !== "undefined") {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      }
    }
    return { message: "Đăng xuất thành công." };
  },

  async authGetSession() {
    try {
      const user = await request("/auth/me", { method: "GET" });
      const token = getToken();
      return user && token ? { user, token } : null;
    } catch (err) {
      if (err.status === 401) return null;
      throw err;
    }
  },

  // ===========================================================================
  // 2. QUẢN LÝ NHÂN VIÊN (EMPLOYEES MANAGEMENT)
  // ===========================================================================

  async employeesList(params = {}) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "" && v !== "all") {
        query.set(k, String(v));
      }
    });
    const qs = query.toString();
    return request(`/employees${qs ? `?${qs}` : ""}`, { method: "GET" });
  },

  async employeeGetById(id) {
    return request(`/employees/${id}`, { method: "GET" });
  },

  async employeeCreate(data) {
    return request("/employees", {
      method: "POST",
      body: JSON.stringify(data),
    });
  },

  async employeeUpdate(id, data) {
    return request(`/employees/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  },

  async employeeSetStatus(id, status) {
    return request(`/employees/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  },

  async employeeResetPassword(id, newPassword) {
    return request(`/employees/${id}/reset-password`, {
      method: "POST",
      body: JSON.stringify({ newPassword }),
    });
  },

  // ===========================================================================
  // 3. THÔNG BÁO (NOTIFICATIONS)
  // ===========================================================================
  async notificationsList(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return request(`/notifications${qs ? `?${qs}` : ""}`);
  },

  async notificationMarkRead(id) {
    return request(`/notifications/${id}/read`, {
      method: "PATCH",
    });
  },

  async notificationMarkAllRead() {
    return request(`/notifications/read-all`, {
      method: "POST",
    });
  },
};

export default httpAdapter;
