import { useEffect, useState } from "react";
import { Modal } from "../../../components/FormKit";
import { Button } from "../../../components/FormKit";
import { EmployeeFields, Field, FormError, fieldClass } from "./employeeShared";
import { generateTempPassword } from "../../../lib/formatters";

const emptyForm = {
  id: "",
  name: "",
  phone: "",
  birthDate: "",
  contract: "Bán thời gian",
  roles: ["Phục vụ"],
  role: "Phục vụ",
  hourlyWage: 28000,
  createAccount: true,
  email: "",
};

// Form thêm nhân viên (có thể cấp tài khoản ngay).
// - nextId: mã nhân viên mới
// - isEmailTaken(email): kiểm tra email đã dùng chưa
// - onCreate(employee): trả nhân viên mới về trang danh sách
export default function AddEmployeeModal({ open, nextId, isEmailTaken, onClose, onCreate }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  // Mỗi lần mở: xóa form cũ
  useEffect(() => {
    if (open) {
      queueMicrotask(() => {
        setForm({ ...emptyForm, id: nextId });
        setError("");
      });
    }
  }, [open, nextId]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const { createAccount, email } = form;

    if (!form.name.trim()) return setError("Vui lòng nhập họ và tên.");
    if (!form.phone.trim()) return setError("Vui lòng nhập số điện thoại.");
    if (!form.roles || form.roles.length === 0) return setError("Nhân viên phải có ít nhất một Role_Tag");
    if (createAccount && !email.trim()) return setError("Vui lòng nhập email đăng nhập.");
    if (createAccount && isEmailTaken(email)) return setError("Email này đã được dùng cho tài khoản khác.");

    let tempPassword = null;
    if (createAccount) {
      tempPassword = generateTempPassword(10);
    }

    onCreate({
      id: form.id,
      name: form.name.trim(),
      phone: form.phone.trim(),
      birthDate: form.birthDate,
      roles: form.roles,
      role: form.roles[0],
      contract: form.contract,
      hourlyWage: Number(form.hourlyWage) || 28000,
      status: "Đang làm việc",
      account: createAccount
        ? {
            email: email.trim(),
            password: tempPassword,
            status: "active",
            mustChangePassword: true,
            tempPassword,
          }
        : null,
    });
    onClose();
  };

  return (
    <Modal open={open} title="Thêm nhân viên" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4 pr-1">
        <FormError message={error} />

        <h4 className="mb-3 text-[14px] font-semibold text-slate-900">Thông tin nhân viên</h4>
        <EmployeeFields form={form} onChange={handleChange} />

        <div className="mt-6 border-t border-slate-200 pt-5">
          <h4 className="text-[14px] font-semibold text-slate-900">Tài khoản đăng nhập</h4>
          <p className="mb-3 mt-1 text-[13px] text-slate-500">
            Quản lý có thể cấp tài khoản cho nhân viên ngay khi tạo hồ sơ.
          </p>

          <label className="mb-4 flex cursor-pointer items-center gap-2">
            <input type="checkbox" name="createAccount" checked={form.createAccount} onChange={handleChange} className="h-4 w-4" />
            <span className="text-[14px] text-slate-800">Cấp tài khoản cho nhân viên</span>
          </label>

          {form.createAccount && (
            <div className="space-y-4">
              <Field label="Email đăng nhập *">
                <input type="email" name="email" autoComplete="off" value={form.email} onChange={handleChange} placeholder="nhanvien@gmail.com" className={fieldClass} />
              </Field>
              <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-[13px] text-sky-900 leading-relaxed">
                <p className="font-semibold text-sky-950">Mật khẩu tạm thời tự động (US02)</p>
                <p className="mt-0.5 text-sky-800">
                  Hệ thống tự động sinh mật khẩu tạm thời ngẫu nhiên (chữ + số, $\ge$ 8 ký tự). Mật khẩu chỉ hiển thị 1 lần duy nhất sau khi lưu để sao chép. Nhân viên bắt buộc phải đổi mật khẩu khi đăng nhập lần đầu.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Hủy</Button>
          <Button type="submit" disabled={!form.roles || form.roles.length === 0}>Thêm nhân viên</Button>
        </div>
      </form>
    </Modal>
  );
}