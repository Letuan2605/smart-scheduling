import { useState } from "react";
import { Eye, EyeOff, X } from "lucide-react";
import { STATUSES } from "./employeeData";
import { STANDARD_ROLES } from "../../../services/shiftConfigService";

// Các thành phần dùng chung cho form nhân viên (thêm / sửa / cấp tài khoản)

export const ROLES = STANDARD_ROLES;
export const CONTRACTS = ["Toàn thời gian", "Bán thời gian"];

export const fieldClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-[14px] text-slate-900 outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100";

export function Field({ label, helper, children, className = "" }) {
  return (
    <div className={className}>
      <label className="mb-1 block text-[13px] font-medium text-slate-600">{label}</label>
      {children}
      {helper && <p className="mt-1 text-[12px] text-slate-500">{helper}</p>}
    </div>
  );
}

export function FormError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-[14px] text-rose-800">
      {message}
    </p>
  );
}

export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? "text" : "password"} className={`${fieldClass} pr-10`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-500 hover:text-slate-800"
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}

// Nhóm ô "Thông tin nhân viên" (dùng cho cả form thêm và form sửa)
export function EmployeeFields({ form, onChange }) {
  const currentRoles = Array.isArray(form.roles)
    ? form.roles
    : (form.role ? [form.role] : ["Phục vụ"]);

  const availableRoles = ROLES.filter((r) => !currentRoles.includes(r));

  const handleRemoveRole = (roleToRemove) => {
    const updated = currentRoles.filter((r) => r !== roleToRemove);
    onChange({ target: { name: "roles", value: updated } });
    onChange({ target: { name: "role", value: updated[0] || "" } });
  };

  const handleAddRole = (roleToAdd) => {
    if (!roleToAdd || currentRoles.includes(roleToAdd)) return;
    const updated = [...currentRoles, roleToAdd];
    onChange({ target: { name: "roles", value: updated } });
    onChange({ target: { name: "role", value: updated[0] || "" } });
  };

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Mã nhân viên">
        <input value={form.id || ""} disabled className={`${fieldClass} bg-slate-50 text-slate-500`} />
      </Field>
      <Field label="Họ và tên *">
        <input name="name" value={form.name || ""} onChange={onChange} placeholder="Nguyễn Văn A" className={fieldClass} />
      </Field>
      <Field label="Số điện thoại *">
        <input name="phone" value={form.phone || ""} onChange={onChange} placeholder="0905xxxxxx" className={fieldClass} />
      </Field>
      <Field label="Ngày sinh">
        <input type="date" name="birthDate" value={form.birthDate || ""} onChange={onChange} className={fieldClass} />
      </Field>
      <Field label="Loại hợp đồng">
        <select name="contract" value={form.contract || "Toàn thời gian"} onChange={onChange} className={fieldClass}>
          {CONTRACTS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </Field>
      <Field label="Vai trò (Role_Tag) *">
        <div className={`min-h-[42px] rounded-lg border bg-white p-2 flex flex-wrap items-center gap-1.5 ${currentRoles.length === 0 ? "border-rose-400 ring-2 ring-rose-100" : "border-slate-200"}`}>
          {currentRoles.map((r) => (
            <span
              key={r}
              className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2.5 py-1 text-[13px] font-medium text-slate-700"
            >
              <span>{r}</span>
              <button
                type="button"
                onClick={() => handleRemoveRole(r)}
                aria-label={`Xóa vai trò ${r}`}
                className="rounded p-0.5 text-slate-400 hover:bg-slate-200 hover:text-slate-700"
              >
                <X size={14} />
              </button>
            </span>
          ))}
          {availableRoles.length > 0 && (
            <select
              aria-label="Thêm vai trò"
              value=""
              onChange={(e) => handleAddRole(e.target.value)}
              className="text-[13px] text-slate-500 bg-transparent outline-none cursor-pointer hover:text-slate-800 py-1"
            >
              <option value="" disabled>+ Thêm vai trò</option>
              {availableRoles.map((r) => (
                <option key={r} value={r}>+ {r}</option>
              ))}
            </select>
          )}
        </div>
        {currentRoles.length === 0 && (
          <p className="mt-1 text-[12px] font-medium text-rose-600">
            Nhân viên phải có ít nhất một Role_Tag
          </p>
        )}
      </Field>
      <Field label="Lương theo giờ (VNĐ)">
        <input
          type="number"
          name="hourlyWage"
          value={form.hourlyWage ?? ""}
          onChange={onChange}
          placeholder="Ví dụ: 30000"
          min="0"
          step="1000"
          className={fieldClass}
        />
      </Field>
      <Field label="Trạng thái">
        <select name="status" value={form.status || "Đang làm việc"} onChange={onChange} className={fieldClass}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </Field>
    </div>
  );
}