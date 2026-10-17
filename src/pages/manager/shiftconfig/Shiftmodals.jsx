import { useState } from "react";
import { Info, AlertTriangle } from "lucide-react";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { Field, inputClass } from "../../../components/FilterBar";
import {
  SHIFT_STATUS,
  fmtDuration,
  validateShift,
  getShiftDurationMin,
  isOvernightShift,
  shiftsOverlap,
} from "./Shiftconfigdata";

// Hai hộp thoại của trang Ca & ràng buộc: thêm/sửa ca mẫu và xác nhận xóa.

const EMPTY = { name: "", startTime: "06:00", endTime: "12:00", multiplier: 1.0, status: "active" };

// Thêm ca (shift = undefined) hoặc sửa ca. Chỉ render khi đang mở nên form luôn bắt đầu đúng dữ liệu.
export function ShiftFormModal({ shift, shifts, onClose, onSubmit }) {
  const [form, setForm] = useState(
    shift ? { multiplier: 1.0, ...shift } : EMPTY
  );
  const [error, setError] = useState("");
  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    setError("");
  };

  const submit = (e) => {
    e.preventDefault();
    const err = validateShift(form, shifts);
    return err ? setError(err) : onSubmit({ ...form, name: form.name.trim(), multiplier: Number(form.multiplier) || 1.0 });
  };

  // Giờ hợp lệ thì hiện thời lượng; trùng giờ với ca đang hoạt động khác thì nhắc (không chặn).
  const duration = getShiftDurationMin(form.startTime, form.endTime);
  const isOvernight = isOvernightShift(form.startTime, form.endTime);
  const valid = form.startTime && form.endTime && form.startTime !== form.endTime;
  const overlap = valid
    ? shifts
        .filter((s) => s.id !== form.id && s.status === "active" && shiftsOverlap(form.startTime, form.endTime, s.startTime, s.endTime))
        .map((s) => s.name)
    : [];

  return (
    <Modal open title={shift ? `Sửa ca mẫu: ${shift.name}` : "Thêm ca mẫu"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 text-[15px]">
        {error && <p role="alert" className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-[14px] text-slate-900">{error}</p>}

        <Field label="Tên ca">
          <input value={form.name} onChange={set("name")} maxLength={30} placeholder="Ví dụ: Sáng" className={inputClass} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Giờ bắt đầu">
            <input type="time" value={form.startTime} onChange={set("startTime")} className={inputClass} />
          </Field>
          <Field label="Giờ kết thúc">
            <input type="time" value={form.endTime} onChange={set("endTime")} className={inputClass} />
          </Field>
        </div>

        {valid && (
          <div className="flex items-center gap-2 text-[14px] text-slate-700">
            <span>Thời lượng ca: <b className="text-slate-900">{fmtDuration(duration)}</b></span>
            {isOvernight && (
              <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[12px] font-medium text-indigo-700">
                Ca qua đêm (+1 ngày)
              </span>
            )}
          </div>
        )}

        {overlap.length > 0 && (
          <p className="flex items-start gap-2 text-[14px] text-slate-700">
            <Info size={16} className="mt-0.5 shrink-0 text-slate-500" />
            Trùng giờ với ca {overlap.join(", ")}. Vẫn lưu được, nhưng mỗi nhân viên chỉ làm một trong hai ca trùng giờ.
          </p>
        )}

        <Field label="Hệ số lương ca (1.0 – 3.0)">
          <input
            type="number"
            step="0.1"
            min="1.0"
            max="3.0"
            value={form.multiplier ?? 1.0}
            onChange={set("multiplier")}
            placeholder="1.0"
            className={inputClass}
          />
        </Field>
        <p className="-mt-2 text-[13px] text-slate-500">
          Mặc định 1.0 cho ca thường; ca đêm hoặc ca đặc biệt thường áp dụng 1.2 hoặc cao hơn.
        </p>

        <Field label="Trạng thái">
          <select value={form.status} onChange={set("status")} className={inputClass}>
            {Object.entries(SHIFT_STATUS).map(([key, { label }]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </Field>
        <p className="text-[13px] text-slate-600">Ca tạm dừng sẽ không xuất hiện khi thiết lập nhu cầu và tạo lịch tự động.</p>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Hủy</Button>
          <Button type="submit" size="lg">{shift ? "Cập nhật" : "Lưu ca mẫu"}</Button>
        </div>
      </form>
    </Modal>
  );
}

// Xác nhận xóa. `lastActive` = đây là ca hoạt động duy nhất nên không được xóa.
// `isUsed` = ca đã được dùng trong lịch làm việc, chỉ cho tạm dừng, không cho xóa.
export function DeleteShiftModal({ shift, lastActive, isUsed, onClose, onConfirm, onPause }) {
  return (
    <Modal open={!!shift} title="Xóa ca mẫu" onClose={onClose}>
      <div className="space-y-4 text-[15px]">
        <p className="text-slate-700">
          Bạn có chắc muốn xóa ca <b className="text-slate-900">{shift?.name}</b> ({shift?.startTime} – {shift?.endTime})?
        </p>

        {isUsed ? (
          <div role="alert" className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-[14px] text-amber-900">
            <AlertTriangle size={20} className="mt-0.5 shrink-0 text-amber-600" />
            <div>
              <p className="font-semibold text-amber-950">Ca này đã được sử dụng trong lịch làm việc</p>
              <p className="mt-1 text-amber-800">
                Để đảm bảo tính toàn vẹn dữ liệu lịch sử ca làm, chấm công và bảng lương, hệ thống không cho phép xóa ca này. Vui lòng chuyển ca sang trạng thái <b>“Tạm dừng”</b> nếu không muốn tiếp tục sử dụng.
              </p>
            </div>
          </div>
        ) : lastActive ? (
          <p role="alert" className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-[14px] text-slate-900">
            Đây là ca hoạt động duy nhất. Cần giữ lại ít nhất một ca để tạo lịch.
          </p>
        ) : (
          <p className="text-[14px] text-slate-600">
            Nếu ca đã từng sử dụng trong quá khứ, bạn nên chọn “Tạm dừng” thay vì xóa để bảo toàn dữ liệu báo cáo.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3 pt-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Hủy</Button>
          {isUsed ? (
            <Button
              type="button"
              size="lg"
              onClick={() => onPause(shift)}
            >
              Chuyển sang Tạm dừng
            </Button>
          ) : (
            <Button
              type="button"
              size="lg"
              disabled={lastActive}
              onClick={() => onConfirm(shift)}
            >
              Xác nhận xóa
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}