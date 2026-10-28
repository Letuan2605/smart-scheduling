import { createContext, useContext, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");
    return saved ? JSON.parse(saved) : null;
  });

  // Gọi sau khi đăng nhập thành công
  const saveLogin = ({ user: newUser, token }) => {
    localStorage.setItem("user", JSON.stringify(newUser));
    localStorage.setItem("token", token);
    setUser(newUser);
  };

  // Chuyển vai trò thử nghiệm demo (đổi phiên ngay, không xóa db)
  const switchUser = (targetUser) => {
    const token = `mock-jwt-token-${targetUser.id || targetUser.employeeId || "switch"}`;
    localStorage.setItem("user", JSON.stringify(targetUser));
    localStorage.setItem("token", token);
    setUser(targetUser);
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, saveLogin, switchUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
