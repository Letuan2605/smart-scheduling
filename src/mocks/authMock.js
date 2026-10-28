// Dữ liệu giả để code giao diện khi Backend chưa xong.
// Khi Backend sẵn sàng thì đặt VITE_USE_MOCK=false.
import { loadDb } from "./db.js";

export const mockLogin = (email) => {
  const isManager = email.startsWith("manager");
  let emp;
  try {
    const db = loadDb();
    emp = (db.employees || []).find(
      (e) =>
        e.account?.email?.toLowerCase() === email.toLowerCase() ||
        e.email?.toLowerCase() === email.toLowerCase()
    );
  } catch {
    emp = null;
  }

  return {
    token: "mock-jwt-token",
    user: {
      id: emp?.id || 1,
      employeeId: emp?.id || (isManager ? "QL001" : "NV001"),
      name: isManager ? "Manager (mock)" : (emp?.name || "Staff (mock)"),
      email,
      role: isManager ? "manager" : "staff",
      roleTags: emp ? [emp.roleTag || emp.role] : ["Phục vụ", "Barista", "Thu ngân"],
    },
  };
};
