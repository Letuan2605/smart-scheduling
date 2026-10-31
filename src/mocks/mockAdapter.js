// MOCK-ONLY: xóa khi có backend.
// =============================================================================
// File: src/mocks/mockAdapter.js
// Tầng: Bộ Điều Hợp Dữ Liệu Giả Lập (Mock Adapter - 3-Tier Architecture)
// Nghiệp vụ: Đọc/ghi tài khoản users và hồ sơ nhân sự employees từ db.js
// Ràng buộc kiến trúc:
// - TÁCH BIỆT users (tài khoản đăng nhập) và employees (hồ sơ nhân sự)
// - Manager CHỈ có bản ghi trong users, KHÔNG có bản ghi trong employees
// - Đăng nhập đọc từ users. Quản lý nhân viên đọc từ employees.
// - Không bao giờ trả mật khẩu ra ngoài giao diện
// =============================================================================

import {
  loadDb,
  getEmployees as dbGetEmployees,
  getEmployeeById as dbGetEmployeeById,
  addEmployee as dbAddEmployee,
  updateEmployee as dbUpdateEmployee,
} from "./db.js";
import { ERROR_CODES, AppError } from "../services/adapters/errors.js";

/**
 * Loại bỏ trường mật khẩu khỏi đối tượng nhân sự trước khi trả ra ngoài.
 * Backend thật chỉ lưu password_hash và không bao giờ serialize ra JSON.
 */
function stripPassword(emp) {
  if (!emp) return null;
  const clone = { ...emp };
  delete clone.password;
  delete clone.password_hash;
  if (clone.account) {
    const accClone = { ...clone.account };
    delete accClone.password;
    delete accClone.password_hash;
    clone.account = accClone;
  }
  return clone;
}

/**
 * Giả lập độ trễ mạng nhẹ (async Promise)
 */
const delay = (ms = 30) => new Promise((resolve) => setTimeout(resolve, ms));

export const mockAdapter = {
  // ===========================================================================
  // 1. XÁC THỰC (AUTHENTICATION - ĐỌC TỪ USERS)
  // ===========================================================================

  /**
   * Đăng nhập: POST /api/auth/login
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{ user: Object, token: string }>}
   */
  async authLogin(email = "", password = "") {
    await delay(30);

    const cleanId = String(email || "").trim();
    const cleanPass = String(password || "").trim();
    const lowerId = cleanId.toLowerCase();

    if (!cleanId || !cleanPass) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        "Vui lòng nhập đầy đủ tài khoản và mật khẩu.",
        422
      );
    }

    const db = loadDb();
    const users = db.users || [];
    const employees = db.employees || [];

    // Tìm tài khoản trong bảng users CHỈ theo email do Manager cấp
    const user = users.find((u) => (u.email || "").toLowerCase() === lowerId);

    if (!user) {
      throw new AppError(
        ERROR_CODES.INVALID_CREDENTIALS,
        "Tài khoản hoặc mật khẩu không đúng.",
        401
      );
    }

    // Kiểm tra trạng thái hoạt động của tài khoản trong users
    if (user.status === "inactive" || user.status === "locked") {
      throw new AppError(
        ERROR_CODES.ACCOUNT_DISABLED,
        "Tài khoản không còn hoạt động.",
        403
      );
    }

    // Nếu là nhân viên, kiểm tra thêm trạng thái hồ sơ nhân sự
    if (user.role === "staff") {
      const emp = employees.find((e) => e.userId === user.id || e.email.toLowerCase() === user.email.toLowerCase());
      if (emp && emp.status === "Nghỉ việc") {
        throw new AppError(
          ERROR_CODES.ACCOUNT_DISABLED,
          "Tài khoản không còn hoạt động.",
          403
        );
      }
    }

    // Kiểm tra mật khẩu (CHỈ CHO MOCK, backend thật kiểm tra password_hash bằng bcrypt/argon2)
    const expectedPass = user.password || "12345678";
    const passMatches =
      cleanPass === expectedPass ||
      (cleanPass === "123456" && expectedPass === "12345678");

    if (!passMatches) {
      throw new AppError(
        ERROR_CODES.INVALID_CREDENTIALS,
        "Tài khoản hoặc mật khẩu không đúng.",
        401
      );
    }

    // Khởi tạo thông tin phiên người dùng chuẩn hóa
    let sessionUser;
    if (user.role === "manager") {
      // Manager CHỈ đọc từ users, KHÔNG có bản ghi employees
      sessionUser = {
        id: "QL001",
        userId: user.id,
        email: user.email,
        name: "Quản Lý Hệ Thống",
        role: "manager",
        roleTag: "Manager",
        roleTags: ["Manager"],
        status: user.status || "active",
      };
    } else {
      // Staff gắn với bản ghi employees tương ứng
      const emp = employees.find((e) => e.userId === user.id || e.email.toLowerCase() === user.email.toLowerCase()) || {};
      sessionUser = {
        id: emp.id || user.id,
        userId: user.id,
        employeeId: emp.id || user.id,
        email: user.email,
        name: emp.name || "Nhân viên",
        role: "staff",
        roleTag: emp.roleTag || emp.role || "Barista",
        roleTags: emp.roleTags || [emp.roleTag || emp.role || "Barista"],
        status: emp.status || "Đang làm việc",
      };
    }

    // Giả lập JWT token an toàn
    const token = `mock-jwt-token-${sessionUser.id}-${Date.now()}`;

    // Lưu phiên vào sessionStorage theo từng tab (nếu chạy trên browser)
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.setItem("user", JSON.stringify(sessionUser));
        sessionStorage.setItem("token", token);
      } catch {
        /* ignore */
      }
    }

    return {
      user: sessionUser,
      token,
      message: "Đăng nhập thành công.",
    };
  },

  /**
   * Đăng xuất: POST /api/auth/logout
   */
  async authLogout() {
    await delay(20);
    if (typeof sessionStorage !== "undefined") {
      try {
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");
      } catch {
        /* ignore */
      }
    }
    if (typeof localStorage !== "undefined") {
      try {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
      } catch {
        /* ignore */
      }
    }
    return { message: "Đã đăng xuất thành công." };
  },

  /**
   * Đọc phiên hiện tại: GET /api/auth/me
   */
  async authGetSession() {
    await delay(10);
    try {
      if (typeof sessionStorage !== "undefined") {
        const sUser = sessionStorage.getItem("user");
        const sToken = sessionStorage.getItem("token");
        if (sUser && sToken) return { user: JSON.parse(sUser), token: sToken };
      }
      if (typeof localStorage !== "undefined") {
        const rawUser = localStorage.getItem("user");
        const token = localStorage.getItem("token");
        if (!rawUser || !token) return null;
        const user = JSON.parse(rawUser);
        if (!user || typeof user !== "object") return null;
        return { user, token };
      }
      return null;
    } catch {
      return null;
    }
  },

  // ===========================================================================
  // 2. QUẢN LÝ NHÂN VIÊN (CHỈ TRẢ VỀ EMPLOYEES, KHÔNG CÓ MANAGER)
  // ===========================================================================

  /**
   * Danh sách nhân viên: GET /api/employees
   * ĐẢM BẢO: Manager không bao giờ xuất hiện trong danh sách này.
   */
  async employeesList(params = {}) {
    await delay(30);
    const employees = dbGetEmployees();

    // Lọc bỏ triệt để mọi bản ghi Manager (nếu còn sót)
    let filtered = employees.filter(
      (e) => e.role !== "manager" && e.role !== "Quản lý" && e.id !== "QL001"
    );

    // Lọc theo từ khóa tìm kiếm
    if (params.search) {
      const q = String(params.search).trim().toLowerCase();
      filtered = filtered.filter(
        (e) =>
          (e.name && e.name.toLowerCase().includes(q)) ||
          (e.id && e.id.toLowerCase().includes(q)) ||
          (e.email && e.email.toLowerCase().includes(q)) ||
          (e.phone && e.phone.includes(q))
      );
    }

    // Lọc theo vai trò (role / roleTag)
    if (params.role && params.role !== "all") {
      filtered = filtered.filter(
        (e) => e.role === params.role || e.roleTag === params.role
      );
    }

    // Lọc theo trạng thái
    if (params.status && params.status !== "all") {
      filtered = filtered.filter((e) => e.status === params.status);
    }

    // Bảo mật: Không bao giờ trả mật khẩu ra giao diện
    return filtered.map(stripPassword);
  },

  /**
   * Chi tiết nhân viên: GET /api/employees/:id
   */
  async employeeGetById(id) {
    await delay(20);
    const emp = dbGetEmployeeById(id);
    if (!emp) {
      throw new AppError(
        ERROR_CODES.NOT_FOUND,
        `Không tìm thấy nhân viên với mã ${id}.`,
        404
      );
    }
    return stripPassword(emp);
  },

  /**
   * Tạo mới nhân viên: POST /api/employees
   * Quản lý tạo nhân viên mới thì tạo users (role staff) và employees cùng lúc.
   * Giao dịch nguyên tử: nếu lỗi thì không lưu bước nào.
   */
  async employeeCreate(data) {
    await delay(50);
    const cleanEmail = String(data.email || data.account?.email || "").trim().toLowerCase();
    const rawPass = data.password || data.account?.password || "";
    const cleanPass = String(rawPass).trim();

    if (!cleanEmail) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        "Vui lòng nhập email đăng nhập.",
        422
      );
    }

    // Kiểm tra định dạng email
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(cleanEmail)) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        "Email không đúng định dạng.",
        422
      );
    }

    // Mật khẩu tối thiểu 8 ký tự
    if (cleanPass.length < 8) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        "Mật khẩu phải có tối thiểu 8 ký tự.",
        422
      );
    }

    // Kiểm tra trùng email trong hệ thống users
    const db = loadDb();
    const users = db.users || [];
    const emailExists = users.some((u) => (u.email || "").toLowerCase() === cleanEmail);
    if (emailExists) {
      throw new AppError(
        ERROR_CODES.EMAIL_EXISTS,
        "Email đã được sử dụng bởi một tài khoản khác trong hệ thống.",
        409
      );
    }

    // Thực hiện tạo atomic trong db.js
    const created = dbAddEmployee({
      ...data,
      email: cleanEmail,
      password: cleanPass,
      role: data.role || "Pha chế",
      status: data.status || "Đang làm việc",
    });

    return stripPassword(created);
  },

  /**
   * Cập nhật thông tin nhân viên: PUT /api/employees/:id
   * Sửa email/mật khẩu cập nhật users; sửa thông tin nhân sự cập nhật employees.
   */
  async employeeUpdate(id, data) {
    await delay(40);
    const current = dbGetEmployeeById(id);
    if (!current) {
      throw new AppError(
        ERROR_CODES.NOT_FOUND,
        `Không tìm thấy nhân viên với mã ${id}.`,
        404
      );
    }

    // Nếu có đổi email, kiểm tra trùng lặp
    const newEmail = String(data.email || data.account?.email || "").trim().toLowerCase();
    if (newEmail && newEmail !== (current.email || "").toLowerCase()) {
      const db = loadDb();
      const users = db.users || [];
      const dup = users.some(
        (u) => (u.email || "").toLowerCase() === newEmail && u.id !== current.userId
      );
      if (dup) {
        throw new AppError(
          ERROR_CODES.EMAIL_EXISTS,
          "Email đã được sử dụng bởi tài khoản khác.",
          409
        );
      }
    }

    // Nếu có đổi mật khẩu, kiểm tra độ dài tối thiểu 8 ký tự
    const newPass = data.password !== undefined ? data.password : data.account?.password;
    if (newPass && String(newPass).trim().length > 0) {
      if (String(newPass).trim().length < 8) {
        throw new AppError(
          ERROR_CODES.VALIDATION_ERROR,
          "Mật khẩu phải có tối thiểu 8 ký tự.",
          422
        );
      }
    }

    const updated = dbUpdateEmployee(id, data);
    return stripPassword(updated);
  },

  /**
   * Cập nhật trạng thái: PATCH /api/employees/:id/status
   * Đổi trạng thái ngừng làm việc cập nhật cả employees và users (tài khoản ngừng thì không đăng nhập được).
   */
  async employeeSetStatus(id, status) {
    await delay(30);
    const updated = dbUpdateEmployee(id, { status });
    return {
      id: updated.id,
      status: updated.status,
      message: "Đã cập nhật trạng thái nhân viên.",
    };
  },

  /**
   * Đặt lại mật khẩu: POST /api/employees/:id/reset-password
   */
  async employeeResetPassword(id, newPassword) {
    await delay(30);
    if (!newPassword || String(newPassword).trim().length < 8) {
      throw new AppError(
        ERROR_CODES.VALIDATION_ERROR,
        "Mật khẩu phải có tối thiểu 8 ký tự.",
        422
      );
    }
    dbUpdateEmployee(id, { password: String(newPassword).trim() });
    return {
      id,
      message: "Đặt lại mật khẩu thành công.",
    };
  },

  // ===========================================================================
  // 3. THÔNG BÁO (NOTIFICATIONS API)
  // ===========================================================================
  async notificationsList() {
    await delay(10);
    const user =
      (typeof sessionStorage !== "undefined" && JSON.parse(sessionStorage.getItem("user") || "null")) ||
      (typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem("user") || "null"));
    if (!user) throw new AppError(ERROR_CODES.UNAUTHORIZED, "Vui lòng đăng nhập.", 401);
    const { getNotifications } = await import("./db.js");
    return getNotifications(user.userId || user.id);
  },

  async notificationMarkRead(id) {
    await delay(10);
    const user =
      (typeof sessionStorage !== "undefined" && JSON.parse(sessionStorage.getItem("user") || "null")) ||
      (typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem("user") || "null"));
    if (!user) throw new AppError(ERROR_CODES.UNAUTHORIZED, "Vui lòng đăng nhập.", 401);
    const { markNotificationRead } = await import("./db.js");
    return markNotificationRead(id, user.userId || user.id);
  },

  async notificationMarkAllRead() {
    await delay(10);
    const user =
      (typeof sessionStorage !== "undefined" && JSON.parse(sessionStorage.getItem("user") || "null")) ||
      (typeof localStorage !== "undefined" && JSON.parse(localStorage.getItem("user") || "null"));
    if (!user) throw new AppError(ERROR_CODES.UNAUTHORIZED, "Vui lòng đăng nhập.", 401);
    const { markAllNotificationsRead } = await import("./db.js");
    return markAllNotificationsRead(user.userId || user.id);
  },
};

// Re-export các module mock để adapters/index.js cung cấp cho services khi USE_MOCK = true
export * as db from "./db.js";
export * as attendanceMock from "./attendanceMock.js";
export * as dashboardMock from "./dashboardMock.js";
export * as leaveMock from "./leaveMock.js";
export * as openShiftMock from "./openShiftMock.js";
export * as openShiftRulesMock from "./openShiftRulesMock.js";
export * as payrollMock from "./payrollMock.js";
export * as reportMock from "./reportMock.js";
export * as scheduleMock from "./scheduleMock.js";
export * as shiftConfigMock from "./shiftConfigMock.js";
export * as shiftExchangeMock from "./shiftExchangeMock.js";
export * as workHoursMock from "./workHoursMock.js";
export * as initialData from "./initialData.js";
export * as profileMock from "./profile.js";
export * as notificationsMock from "./notifications.js";
export * as attendanceMocks from "./attendance.js";

export default mockAdapter;
