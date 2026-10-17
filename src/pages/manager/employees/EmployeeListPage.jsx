import { useEffect, useMemo, useRef, useState } from "react";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { PageCard, Pagination, SearchInput, Alert } from "../../../components/PageKit";
import { inputClass } from "../../../components/FilterBar";
import AddEmployeeModal from "./AddEmployeeModal";
import { EmployeeFields, Field, FormError, PasswordInput, fieldClass, ROLES, CONTRACTS } from "./employeeShared";
import { getSavedWageRates, saveWageRates } from "../../../services/payrollService";

// Quản lý nhân viên - bố cục đồng bộ với trang Tổng hợp chấm công.
// Mỗi dòng chỉ có một nút "⋮" chứa mọi thao tác (sửa, cấp/khóa tài khoản, cho nghỉ việc).

const initialEmployees = [
  { id: "NV001", name: "Nguyễn Văn An", phone: "0905123456", birthDate: "2002-05-12", role: "Phục vụ", contract: "Toàn thời gian", hourlyWage: 35000, status: "Đang làm việc", account: { email: "nguyenvanan@gmail.com", password: "12345678", status: "active" } },
  { id: "NV002", name: "Trần Thị Bích", phone: "0905123457", birthDate: "2001-08-20", role: "Pha chế", contract: "Toàn thời gian", hourlyWage: 30000, status: "Đang làm việc", account: { email: "tranthibich@gmail.com", password: "12345678", status: "active" } },
  { id: "NV003", name: "Lê Minh Cường", phone: "0905123458", birthDate: "2003-01-15", role: "Phục vụ", contract: "Bán thời gian", hourlyWage: 28000, status: "Đang làm việc", account: null },
  { id: "NV004", name: "Phạm Thị Dung", phone: "0905123459", birthDate: "2002-11-03", role: "Pha chế", contract: "Bán thời gian", hourlyWage: 30000, status: "Nghỉ phép", account: { email: "phamthidung@gmail.com", password: "12345678", status: "active" } },
  { id: "NV005", name: "Hoàng Văn Nam", phone: "0905123460", birthDate: "2001-06-25", role: "Phục vụ", contract: "Bán thời gian", hourlyWage: 28000, status: "Đang làm việc", account: null },
];

const STATUSES = ["Đang làm việc", "Nghỉ phép", "Nghỉ việc"];
const STATUS_HEX = { "Đang làm việc": "#10b981", "Nghỉ phép": "#f59e0b", "Nghỉ việc": "#94a3b8" };
const PAGE_SIZES = [7, 10, 20];

const initialsOf = (name) => {
  const p = name.trim().split(/\s+/);
  return (p.length > 1 ? p[p.length - 2][0] + p[p.length - 1][0] : p[0][0]).toUpperCase();
};
const fmtBirth = (iso) => (iso ? iso.split("-").reverse().join("/") : "—");

// Huy hiệu: nền màu nhạt + chấm màu
function Pill({ hex, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-medium text-slate-800" style={{ backgroundColor: `${hex}1f` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: hex }} />
      {children}
    </span>
  );
}

// Menu "⋮" đặt vị trí cố định để không bị khung cuộn của bảng cắt mất
function RowMenu({ items, anchor, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (e.type === "mousedown" && ref.current?.contains(e.target)) return;
      onClose();
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [onClose]);

  const openUp = anchor.bottom + 180 > window.innerHeight;
  return (
    <div
      ref={ref}
      role="menu"
      style={{
        position: "fixed",
        right: window.innerWidth - anchor.right,
        top: openUp ? undefined : anchor.bottom + 4,
        bottom: openUp ? window.innerHeight - anchor.top + 4 : undefined,
      }}
      className="z-50 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg"
    >
      {items.map((it) => (
        <button
          key={it.label}
          type="button"
          role="menuitem"
          onClick={() => { onClose(); it.onClick(); }}
          className={`block w-full px-4 py-2 text-left text-[14px] hover:bg-slate-50 ${it.danger ? "text-rose-600" : "text-slate-800"}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState(initialEmployees);

  // Bộ lọc + phân trang
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [contractFilter, setContractFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);

  // Hộp thoại đang mở: null | "add" | "edit" | "account" | "success" | "delete"
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [created, setCreated] = useState(null); // tài khoản vừa cấp
  const [notice, setNotice] = useState("");
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  // ---------- Lọc ----------
  const keyword = search.toLowerCase().trim();
  const baseFiltered = useMemo(
    () =>
      employees.filter(
        (e) =>
          (!keyword || e.name.toLowerCase().includes(keyword) || e.id.toLowerCase().includes(keyword)) &&
          (!roleFilter || e.role === roleFilter) &&
          (!contractFilter || e.contract === contractFilter)
      ),
    [employees, keyword, roleFilter, contractFilter]
  );
  const rows = baseFiltered.filter((e) => !statusFilter || e.status === statusFilter);
  const countOf = (s) => (s ? baseFiltered.filter((e) => e.status === s).length : baseFiltered.length);

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const canClear = search || roleFilter || contractFilter || statusFilter;

  // ---------- Hộp thoại ----------
  const openModal = (type, emp = null) => {
    setSelected(emp);
    setError("");
    setForm(
      emp
        ? {
            ...emp,
            email: emp.account?.email || "",
            password: emp.account?.password || "",
            hourlyWage: emp.hourlyWage ?? 28000,
            changePasswordFirstLogin: true,
          }
        : {}
    );
    setModal(type);
  };
  const closeModal = () => {
    setModal(null);
    setSelected(null);
    setError("");
  };
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  };

  // Sửa 1 nhân viên theo mã
  const patch = (id, fn) => setEmployees((prev) => prev.map((e) => (e.id === id ? fn(e) : e)));
  const isEmailTaken = (email, exceptId) =>
    employees.some((e) => e.id !== exceptId && e.account?.email.toLowerCase() === email.trim().toLowerCase());

  // ---------- Thao tác ----------
  const handleAdd = (emp) => {
    setEmployees((prev) => [...prev, emp]);
    if (emp.hourlyWage) {
      const rates = getSavedWageRates();
      rates[emp.id] = Number(emp.hourlyWage);
      saveWageRates(rates);
    }
    if (emp.account) {
      setCreated({ name: emp.name, email: emp.account.email });
      setModal("success");
    } else {
      setNotice(`Đã thêm nhân viên ${emp.name}.`);
    }
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    const hasAccount = !!selected.account;
    if (!form.name.trim()) return setError("Vui lòng nhập họ và tên.");
    if (!form.phone.trim()) return setError("Vui lòng nhập số điện thoại.");
    if (hasAccount && !form.email.trim()) return setError("Vui lòng nhập email đăng nhập.");
    if (hasAccount && isEmailTaken(form.email, selected.id)) return setError("Email này đã được dùng cho tài khoản khác.");
    if (hasAccount && !form.password.trim()) return setError("Mật khẩu không được để trống.");

    const updatedWage = form.hourlyWage ? Number(form.hourlyWage) : (selected.hourlyWage || 28000);
    const rates = getSavedWageRates();
    rates[selected.id] = updatedWage;
    saveWageRates(rates);

    patch(selected.id, (emp) => ({
      ...emp,
      name: form.name.trim(),
      phone: form.phone.trim(),
      birthDate: form.birthDate,
      contract: form.contract,
      role: form.role,
      hourlyWage: updatedWage,
      account: hasAccount ? { ...emp.account, email: form.email.trim(), password: form.password } : null,
    }));
    setNotice(`Đã lưu thay đổi cho ${form.name.trim()}.`);
    closeModal();
  };

  const handleCreateAccount = (e) => {
    e.preventDefault();
    if (!form.email?.trim()) return setError("Vui lòng nhập email đăng nhập.");
    if (isEmailTaken(form.email)) return setError("Email này đã được dùng cho tài khoản khác.");
    if (!form.password?.trim()) return setError("Vui lòng nhập mật khẩu.");

    patch(selected.id, (emp) => ({ ...emp, account: { email: form.email.trim(), password: form.password, status: "active" } }));
    setCreated({ name: selected.name, email: form.email.trim() });
    setSelected(null);
    setModal("success");
  };

  const toggleAccount = (emp) => {
    const locked = emp.account.status === "locked";
    patch(emp.id, (x) => ({ ...x, account: { ...x.account, status: locked ? "active" : "locked" } }));
    setNotice(`Đã ${locked ? "mở khóa" : "khóa"} tài khoản của ${emp.name}.`);
  };

  // "Xóa" = cho nghỉ việc + khóa tài khoản, vẫn giữ dữ liệu lịch sử
  const confirmDelete = () => {
    patch(selected.id, (emp) => ({ ...emp, status: "Nghỉ việc", account: emp.account && { ...emp.account, status: "locked" } }));
    setNotice(`Đã chuyển ${selected.name} sang trạng thái nghỉ việc.`);
    closeModal();
  };

  // ---------- Menu ⋮ ----------
  const openMenu = (e, emp) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setMenu(menu?.emp.id === emp.id ? null : { emp, anchor: { right: r.right, top: r.top, bottom: r.bottom } });
  };

  const menuItems = (emp) => [
    { label: "Sửa thông tin", onClick: () => openModal("edit", emp) },
    emp.account
      ? { label: emp.account.status === "locked" ? "Mở khóa tài khoản" : "Khóa tài khoản", onClick: () => toggleAccount(emp) }
      : { label: "Cấp tài khoản", onClick: () => openModal("account", emp) },
    ...(emp.status !== "Nghỉ việc" ? [{ label: "Cho nghỉ việc", danger: true, onClick: () => openModal("delete", emp) }] : []),
  ];

  const th = "px-4 py-3 text-left text-[13px] font-semibold text-slate-600";
  const select = (label, value, set, allLabel, options, width) => (
    <div className={width}>
      <select aria-label={label} value={value} onChange={(e) => set(e.target.value)} className={inputClass}>
        <option value="">{allLabel}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );

  return (
    <>
      <PageCard
        title="Quản lý nhân viên"
        subtitle="Danh sách nhân viên và thông tin phục vụ việc xếp lịch."
        actions={<Button onClick={() => openModal("add")}>+ Thêm nhân viên</Button>}
      >
        {notice && (
          <Alert tone="success" className="mb-4">
            {notice}
          </Alert>
        )}

        {/* TAB TRẠNG THÁI + BỘ LỌC */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
            {["", ...STATUSES].map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={statusFilter === s}
                onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${
                  statusFilter === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                {s || "Tất cả"}
                <span className="text-[12px] tabular-nums text-slate-400">{countOf(s)}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SearchInput
              value={search}
              onChange={(val) => { setSearch(val); setPage(1); }}
              placeholder="Tìm tên hoặc mã nhân viên..."
            />
            {select("Vai trò", roleFilter, (v) => { setRoleFilter(v); setPage(1); }, "Tất cả vai trò", ROLES, "w-40")}
            {select("Loại hợp đồng", contractFilter, (v) => { setContractFilter(v); setPage(1); }, "Tất cả hợp đồng", CONTRACTS, "w-44")}
            {canClear && (
              <Button type="button" variant="ghost" size="lg" onClick={() => { setSearch(""); setRoleFilter(""); setContractFilter(""); setStatusFilter(""); setPage(1); }}>
                Xóa bộ lọc
              </Button>
            )}
          </div>
        </div>

        {/* BẢNG */}
        {rows.length === 0 ? (
          <p className="py-10 text-center text-[15px] text-slate-500">Không có nhân viên phù hợp với bộ lọc hiện tại.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-[14px]">
              <thead>
                <tr className="bg-slate-50">
                  <th className={`${th} rounded-l-lg`}>Nhân viên</th>
                  <th className={th}>Vai trò</th>
                  <th className={th}>Loại hợp đồng</th>
                  <th className={th}>Ngày sinh</th>
                  <th className={th}>Tài khoản</th>
                  <th className={th}>Trạng thái</th>
                  <th className={`${th} rounded-r-lg`} />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((emp) => {
                  const locked = emp.account?.status === "locked";
                  return (
                    <tr key={emp.id} onClick={() => openModal("edit", emp)} className="cursor-pointer border-b border-slate-100 text-slate-900 transition-colors last:border-0 hover:bg-slate-50">
                      <td className="px-4 py-3.5">
                        <span className="flex items-center gap-3">
                          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-semibold text-slate-600">{initialsOf(emp.name)}</span>
                          <span>
                            <span className="block font-medium">{emp.name}</span>
                            <span className="block text-[12px] text-slate-500">{emp.id} • {emp.phone}</span>
                          </span>
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">{emp.role}</td>
                      <td className="whitespace-nowrap px-4 py-3.5">{emp.contract}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{fmtBirth(emp.birthDate)}</td>
                      <td className="px-4 py-3.5">
                        {emp.account ? (
                          <>
                            <Pill hex={locked ? "#f43f5e" : "#10b981"}>{locked ? "Đã khóa" : "Đã cấp"}</Pill>
                            <span className="mt-1 block text-[12px] text-slate-500">{emp.account.email}</span>
                          </>
                        ) : (
                          <span className="text-slate-400">Chưa cấp</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5"><Pill hex={STATUS_HEX[emp.status]}>{emp.status}</Pill></td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          type="button"
                          aria-label={`Thao tác với ${emp.name}`}
                          aria-haspopup="menu"
                          onClick={(e) => openMenu(e, emp)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                        >
                          <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                            <circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" />
                          </svg>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PHÂN TRANG */}
        {rows.length > 0 && (
          <Pagination
            page={safePage}
            pageSize={pageSize}
            total={rows.length}
            unit="nhân viên"
            onPage={setPage}
            onPageSize={setPageSize}
            sizes={PAGE_SIZES}
          />
        )}
      </PageCard>

      {menu && <RowMenu anchor={menu.anchor} items={menuItems(menu.emp)} onClose={() => setMenu(null)} />}

      {/* THÊM NHÂN VIÊN (component riêng) */}
      <AddEmployeeModal
        open={modal === "add"}
        nextId={`NV${String(employees.length + 1).padStart(3, "0")}`}
        isEmailTaken={isEmailTaken}
        onClose={closeModal}
        onCreate={handleAdd}
      />

      {/* SỬA NHÂN VIÊN */}
      <Modal open={modal === "edit"} title="Sửa nhân viên" onClose={closeModal}>
        <form onSubmit={handleUpdate} className="max-h-[75vh] overflow-y-auto pr-1">
          <FormError message={error} />
          <EmployeeFields form={form} onChange={handleChange} />
          {selected?.account && (
            <div className="mt-6 space-y-4 border-t border-slate-200 pt-5">
              <h4 className="text-[14px] font-semibold text-slate-900">Tài khoản đăng nhập</h4>
              <Field label="Email đăng nhập">
                <input type="email" name="email" value={form.email} onChange={handleChange} className={fieldClass} />
              </Field>
              <Field label="Mật khẩu">
                <PasswordInput name="password" value={form.password} onChange={handleChange} />
              </Field>
            </div>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={closeModal}>Hủy</Button>
            <Button type="submit">Lưu thay đổi</Button>
          </div>
        </form>
      </Modal>

      {/* CẤP TÀI KHOẢN */}
      <Modal open={modal === "account"} title="Cấp tài khoản" onClose={closeModal}>
        <form onSubmit={handleCreateAccount} className="space-y-4">
          <FormError message={error} />
          <p className="text-[14px] text-slate-600">
            Nhân viên: <b className="text-slate-900">{selected?.name}</b> ({selected?.id})
          </p>
          <Field label="Email đăng nhập *">
            <input type="email" name="email" value={form.email || ""} onChange={handleChange} placeholder="nhanvien@gmail.com" className={fieldClass} />
          </Field>
          <Field label="Mật khẩu *">
            <PasswordInput name="password" value={form.password || ""} onChange={handleChange} placeholder="Nhập mật khẩu" />
          </Field>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" name="changePasswordFirstLogin" checked={!!form.changePasswordFirstLogin} onChange={handleChange} className="h-4 w-4" />
            <span className="text-[13px] text-slate-600">Yêu cầu đổi mật khẩu khi đăng nhập lần đầu</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="lg" onClick={closeModal}>Hủy</Button>
            <Button type="submit">Cấp tài khoản</Button>
          </div>
        </form>
      </Modal>

      {/* CẤP TÀI KHOẢN THÀNH CÔNG */}
      <Modal open={modal === "success"} title="Cấp tài khoản thành công" onClose={closeModal}>
        <div className="space-y-4">
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-[14px] text-emerald-900">
            Tài khoản đã được tạo. Hãy gửi email và mật khẩu cho nhân viên.
          </div>
          <div className="rounded-xl border border-slate-200 p-4 text-[14px]">
            <p className="text-[12px] text-slate-500">Nhân viên</p>
            <p className="font-medium text-slate-900">{created?.name}</p>
            <p className="mt-3 text-[12px] text-slate-500">Email đăng nhập</p>
            <p className="text-slate-800">{created?.email}</p>
          </div>
          <div className="flex justify-end">
            <Button type="button" onClick={closeModal}>Đã hiểu</Button>
          </div>
        </div>
      </Modal>

      {/* XÁC NHẬN CHO NGHỈ VIỆC */}
      <Modal open={modal === "delete"} title="Cho nhân viên nghỉ việc" onClose={closeModal}>
        <div className="space-y-4">
          <p className="text-[14px] text-slate-700">
            Bạn có chắc muốn cho <b className="text-slate-900">{selected?.name}</b> nghỉ việc? Tài khoản sẽ bị khóa, dữ liệu lịch sử vẫn được giữ lại.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={closeModal}>Hủy</Button>
            <Button type="button" onClick={confirmDelete}>Xác nhận</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}