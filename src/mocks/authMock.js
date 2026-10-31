// MOCK-ONLY: xóa khi có backend.
// =============================================================================
// File: src/mocks/authMock.js
// Tầng: Dữ liệu giả lập (Mock / Auth - Đọc từ users)
// Nghiệp vụ: Đăng nhập từ bảng db.users (US01 / Phase A Fix)
// Manager CHỈ có trong users, Staff liên kết từ users sang employees
// =============================================================================

import { loadDb } from "./db.js";
import { ERROR_CODES, AppError } from "../services/adapters/errors.js";

/**
 * Hàm đăng nhập đồng bộ của Mock (dùng trực tiếp cho unit tests hoặc làm ruột cho mockAdapter)
 * @param {string} accountIdentifier
 * @param {string} password
 * @returns {{ user: Object, token: string }}
 */
export const mockLogin = (accountIdentifier = "", password = "") => {
  const cleanId = String(accountIdentifier || "").trim();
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

  // Tìm trong users CHỈ theo email do Manager cấp (không dùng mã nhân viên/QL001/NV001)
  const user = users.find((u) => (u.email || "").toLowerCase() === lowerId);

  if (!user) {
    throw new AppError(
      ERROR_CODES.INVALID_CREDENTIALS,
      "Tài khoản hoặc mật khẩu không đúng.",
      401
    );
  }

  // Kiểm tra trạng thái hoạt động tài khoản:
  if (user.status === "inactive" || user.status === "locked") {
    throw new AppError(
      ERROR_CODES.ACCOUNT_DISABLED,
      "Tài khoản không còn hoạt động.",
      403
    );
  }

  // Kiểm tra mật khẩu (CHỈ CHO MOCK, backend thật lưu password_hash)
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

  let sessionUser;

  if (user.role === "manager") {
    sessionUser = {
      id: "QL001",
      userId: user.id,
      employeeId: "QL001",
      name: "Quản lý Cửa Hàng",
      email: user.email,
      role: "manager",
      roleTag: "Manager",
      roleTags: ["Manager"],
      status: "Đang làm việc",
    };
  } else {
    const emp = employees.find(
      (e) =>
        e.userId === user.id ||
        (e.email || "").toLowerCase() === user.email.toLowerCase()
    );

    if (emp && emp.status === "Nghỉ việc") {
      throw new AppError(
        ERROR_CODES.ACCOUNT_DISABLED,
        "Tài khoản không còn hoạt động.",
        403
      );
    }

    sessionUser = {
      id: emp ? emp.id : user.id,
      userId: user.id,
      employeeId: emp ? emp.id : user.id,
      employeeCode: emp ? emp.id : user.id,
      name: emp ? emp.name : "Nhân viên",
      email: user.email,
      role: "staff",
      roleTag: emp?.roleTag || emp?.role || "Nhân viên",
      roleTags: [emp?.roleTag || emp?.role || "Nhân viên"],
      status: emp?.status || "Đang làm việc",
    };
  }

  const token = `mock-jwt-token-${sessionUser.id}`;

  if (typeof localStorage !== "undefined") {
    localStorage.setItem("user", JSON.stringify(sessionUser));
    localStorage.setItem("token", token);
  }

  return { user: sessionUser, token };
};

export default {
  mockLogin,
};
