import { useState } from "react";
import { Copy, Check, AlertTriangle } from "lucide-react";
import { Modal } from "../../../../components/FormKit";
import { Button } from "../../../../components/FormKit";
import { Field, FormError, fieldClass } from "../employeeShared";

/**
 * Hộp thoại cấp tài khoản nhân viên (US02)
 */
export function GrantAccountModal({
  open,
  selected,
  form,
  onChange,
  error,
  onClose,
  onSubmit,
}) {
  return (
    <Modal open={open} title={`Cấp tài khoản cho ${selected?.name || ""}`} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-4">
        <FormError message={error} />
        <p className="text-[13px] text-slate-600">
          Nhân viên sẽ dùng email này để đăng nhập vào hệ thống.
        </p>
        <Field label="Email đăng nhập *">
          <input
            type="email"
            name="email"
            value={form.email || ""}
            onChange={onChange}
            placeholder="nhanvien@gmail.com"
            className={fieldClass}
          />
        </Field>
        <div className="rounded-xl border border-sky-200 bg-sky-50/70 p-3.5 text-[13px] text-sky-900 leading-relaxed">
          <p className="font-semibold text-sky-950">Mật khẩu tạm thời tự động (US02)</p>
          <p className="mt-0.5 text-sky-800">
            Hệ thống sẽ tự động sinh mật khẩu tạm thời ngẫu nhiên (chữ + số, tối thiểu 8 ký tự). Mật khẩu chỉ hiển thị 1 lần duy nhất sau khi lưu để bạn sao chép và gửi cho nhân viên. Nhân viên bắt buộc phải đổi mật khẩu khi đăng nhập lần đầu.
          </p>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            Hủy
          </Button>
          <Button type="submit">Cấp tài khoản</Button>
        </div>
      </form>
    </Modal>
  );
}

/**
 * Hộp thoại hiển thị mật khẩu tạm thời 1 LẦN DUY NHẤT (US02)
 */
export function TempPasswordModal({ open, data, created, onClose }) {
  const payload = data || created;
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (payload?.tempPassword) {
      navigator.clipboard.writeText(payload.tempPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (!open || !payload) return null;

  return (
    <Modal
      open={open}
      title={payload.isReset ? "Đặt lại mật khẩu thành công" : "Cấp tài khoản thành công"}
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-3.5 text-[13px] text-amber-900 flex items-start gap-2.5">
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-950">Mật khẩu chỉ hiển thị 1 lần duy nhất!</p>
            <p className="mt-0.5 text-amber-800 leading-relaxed">
              Hãy sao chép và gửi mật khẩu này cho nhân viên. Sau khi đóng hộp thoại này, bạn sẽ <strong>không thể xem lại</strong> mật khẩu này được nữa.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <div>
            <p className="text-[12px] font-medium text-slate-500">Nhân viên</p>
            <p className="font-semibold text-slate-900">{payload.name}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-slate-500">Email đăng nhập</p>
            <p className="text-[14px] text-slate-800">{payload.email}</p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-slate-500">Mật khẩu tạm thời</p>
            <div className="mt-1 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5">
              <span className="font-mono text-[16px] font-bold tracking-wider text-slate-900 select-all">
                {payload.tempPassword}
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="flex items-center gap-1.5"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Đã sao chép" : "Sao chép"}</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="button" onClick={onClose}>
            Đã sao chép & Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export { TempPasswordModal as AccountSuccessModal };
