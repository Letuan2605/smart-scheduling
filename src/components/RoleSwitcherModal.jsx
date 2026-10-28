/**
 * File: src/components/RoleSwitcherModal.jsx
 * Tầng: Thành phần dùng chung (Component / RoleSwitcher)
 * Nghiệp vụ: Chuyển đổi qua lại giữa Quản lý và từng Nhân viên thật ngay lập tức (Chế độ Demo)
 */
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { loadDb } from "../mocks/db.js";
import { roleLabel } from "./PageKit.jsx";
import Modal from "./Modal.jsx";
import Button from "./Button.jsx";

function initials(name = "") {
  if (!name || typeof name !== "string") return "NV";
  const clean = name.replace(/\([^)]*\)/g, "").trim();
  const words = clean.split(/\s+/).filter((w) => /[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/.test(w));
  if (words.length === 0) return "NV";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  const first = words[0].match(/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/)?.[0] || "";
  const last = words[words.length - 1].match(/[a-zA-Z0-9\u00C0-\u024F\u1EA0-\u1EF9]/)?.[0] || "";
  return (first + last).toUpperCase() || "NV";
}

export default function RoleSwitcherModal({ open, onClose }) {
  const { user, switchUser } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");

  const accounts = useMemo(() => {
    let employees;
    try {
      const db = loadDb();
      employees = (db.employees || []).filter((e) => e.status !== "Nghỉ việc");
    } catch {
      employees = [];
    }

    const managerAccount = {
      id: "QL001",
      employeeId: "QL001",
      name: "Quản lý (Demo)",
      email: "manager@gmail.com",
      role: "manager",
      roleTags: ["Manager"],
      displayRole: "Quản lý",
    };

    const staffAccounts = employees.map((emp) => ({
      id: emp.id,
      employeeId: emp.id,
      name: emp.name,
      email: emp.account?.email || emp.email || `${emp.id.toLowerCase()}@coffeeshop.vn`,
      role: "staff",
      roleTags: [emp.roleTag || emp.role || "Nhân viên"],
      displayRole: roleLabel(emp.roleTag || emp.role),
      contract: emp.contract || "Bán thời gian",
    }));

    return [managerAccount, ...staffAccounts];
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.email.toLowerCase().includes(q) ||
        a.employeeId.toLowerCase().includes(q) ||
        a.displayRole.toLowerCase().includes(q)
    );
  }, [accounts, search]);

  const handleSelect = (target) => {
    switchUser(target);
    onClose();
    if (target.role === "manager") {
      navigate("/manager/schedule");
    } else {
      navigate("/employees/schedule");
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Chuyển vai trò thử nghiệm (Demo)"
      footer={
        <div className="flex justify-end">
          <Button type="button" variant="ghost" onClick={onClose}>
            Đóng
          </Button>
        </div>
      }
    >
      <div className="space-y-3 text-left">
        <p className="text-[13px] text-slate-500">
          Chọn tài khoản để đổi phiên làm việc ngay lập tức mà không cần đăng xuất. Dữ liệu thử nghiệm được bảo toàn 100%.
        </p>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Tìm tên, mã nhân viên hoặc vai trò..."
          className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] outline-none focus:border-[#3F62C4] focus:ring-2 focus:ring-[#3F62C4]/15"
        />

        <div className="max-h-[360px] overflow-y-auto space-y-1.5 pr-1 [scrollbar-width:thin]">
          {filtered.map((acc) => {
            const isCurrent =
              acc.role === "manager"
                ? user?.role === "manager"
                : (user?.employeeId || user?.id) === acc.employeeId;

            return (
              <button
                key={acc.employeeId}
                type="button"
                onClick={() => handleSelect(acc)}
                className={`w-full flex items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition ${
                  isCurrent
                    ? "border-[#3F62C4] bg-[#EEF2FB]/70 text-[#0E1A3A]"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full text-[12px] font-bold text-white ${
                      acc.role === "manager" ? "bg-slate-900" : "bg-[#3F62C4]"
                    }`}
                  >
                    {acc.role === "manager" ? "QL" : initials(acc.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[13.5px] font-semibold text-slate-900">
                      {acc.name} <span className="text-[11.5px] font-normal text-slate-500">({acc.employeeId})</span>
                    </p>
                    <p className="truncate text-[12px] text-slate-500">{acc.email}</p>
                  </div>
                </div>

                <div className="shrink-0 flex items-center gap-2">
                  <span className="inline-block rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                    {acc.displayRole}
                  </span>
                  {isCurrent && (
                    <span className="rounded-full bg-[#3F62C4] px-2 py-0.5 text-[11px] font-bold text-white">
                      Đang chọn
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
