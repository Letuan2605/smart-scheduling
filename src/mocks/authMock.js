// =============================================================================
// File: src/mocks/authMock.js
// Tầng: Dữ liệu giả lập (Mock / Auth)
// Nghiệp vụ: Đăng nhập Manager và gắn phiên Staff với nhân viên thật từ db (US01)
// =============================================================================
import { loadDb } from "./db.js";

/**
 * Giả lập đăng nhập:
 * - Manager: email bắt đầu bằng 'manager' hoặc 'admin'
 * - Staff: tìm trong db.employees theo email tài khoản, kiểm tra trạng thái hoạt động & mật khẩu demo
 */
export const mockLogin = (email = "", password = "") => {
  const cleanEmail = String(email || "").trim().toLowerCase();
  const isManager = cleanEmail.startsWith("manager") || cleanEmail.startsWith("admin");

  if (isManager) {
    return {
      token: "mock-jwt-token-manager",
      user: {
        id: "QL001",
        employeeId: "QL001",
        name: "Quản lý (Demo)",
        email: cleanEmail || "manager@gmail.com",
        role: "manager",
        roleTags: ["Manager"],
      },
    };
  }

  const db = loadDb();
  const emp = (db.employees || []).find((e) => {
    const accEmail = (e.account?.email || e.email || "").toLowerCase();
    return accEmail === cleanEmail;
  });

  if (!emp) {
    throw new Error("Email hoặc mật khẩu không đúng, hoặc tài khoản không còn hoạt động.");
  }

  if (emp.status === "Nghỉ việc" || emp.account?.status === "inactive" || emp.account?.status === "locked") {
    throw new Error("Tài khoản không còn hoạt động.");
  }

  // Mật khẩu demo: chấp nhận password lưu trong tài khoản hoặc '123456' / '12345678'
  const expectedPass = emp.account?.password || "123456";
  if (password && password !== expectedPass && password !== "123456" && password !== "12345678") {
    throw new Error("Email hoặc mật khẩu không đúng, hoặc tài khoản không còn hoạt động.");
  }

  return {
    token: `mock-jwt-token-${emp.id}`,
    user: {
      id: emp.id,
      employeeId: emp.id,
      name: emp.name,
      email: emp.account?.email || emp.email || cleanEmail,
      role: "staff",
      roleTags: [emp.roleTag || emp.role || "Nhân viên"],
      contract: emp.contract || "Toàn thời gian",
    },
  };
};
