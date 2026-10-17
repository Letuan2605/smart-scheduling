import { useState } from "react";
import { Check, X } from "lucide-react";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import Loading from "../../../components/Loading";
import { Field, inputClass } from "../../../components/FilterBar";

/* eslint-disable react-refresh/only-export-components */

// Dùng chung: tên + màu trạng thái, nhãn vai trò, nhãn trạng thái; kèm 3 hộp thoại:
// chi tiết đơn, từ chối đơn, tạo đơn xin nghỉ.

// Mỗi trạng thái đơn có đúng một nhãn tiếng Việt và một màu.
export const STATUS = {
  pending: { label: "Chờ duyệt", hex: "#f59e0b" },
  approved: { label: "Đã duyệt, cần người thay", hex: "#0ea5e9" },
  replacement_pending: { label: "Chờ người thay xác nhận", hex: "#8b5cf6" },
  replacement_confirmed: { label: "Đã có người thay", hex: "#10b981" },
  rejected: { label: "Đã từ chối", hex: "#f43f5e" },
};

const ROLE_LABEL = { Barista: "Pha chế", Cashier: "Thu ngân", Shift_Leader: "Quản lý ca" };
export const roleLabel = (tag) => ROLE_LABEL[tag] ?? String(tag ?? "").replace(/_/g, " ");

export const LEAVE_TYPES = { emergency: "Nghỉ ốm đột xuất", planned: "Nghỉ việc cá nhân" };

// Lớp CSS dùng lại
export const outlineBtn =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-[14px] font-medium text-slate-900 hover:bg-slate-50";

// Nhãn trạng thái: nền trắng, viền mảnh, chấm màu.
export function LeaveStatus({ status }) {
  const { label, hex } = STATUS[status] ?? STATUS.pending;
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[14px] font-medium text-slate-900">
      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: hex }} />
      {label}
    </span>
  );
}

const Row = ({ label, children }) => (
  <div className="flex justify-between gap-4 py-2 text-[15px]">
    <dt className="text-slate-600">{label}</dt>
    <dd className="text-right font-medium text-slate-900">{children}</dd>
  </div>
);

const Notice = ({ children }) => (
  <p className="rounded-lg border border-slate-300 bg-slate-50 p-4 text-[15px] text-slate-900">{children}</p>
);

// Một ứng viên thay thế do hệ thống gợi ý.
function Candidate({ cand, best, onPick }) {  // onPick = undefined thì chỉ xem, không chọn được
  return (
    <li className={`rounded-lg border p-4 ${best ? "border-slate-900" : "border-slate-300"}`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-3">
          <img src={cand.avatar} alt="" className="h-10 w-10 rounded-full border border-slate-200 object-cover" />
          <span>
            <span className="block font-medium text-slate-900">
              {cand.name} {best && <span className="ml-1 rounded border border-slate-300 px-1.5 py-0.5 text-[12px] font-medium">Tối ưu nhất</span>}
            </span>
            <span className="block text-[13px] text-slate-600">{cand.id} • {cand.role}</span>
          </span>
        </span>
        <b className="text-[15px] tabular-nums text-slate-900">{cand.matchScore}% phù hợp</b>
      </div>
      <ul className="mt-3 space-y-1 border-t border-slate-200 pt-3 text-[14px] text-slate-700">
        {cand.reasons.map((r) => (
          <li key={r} className="flex items-center gap-2"><Check size={14} className="text-emerald-600" />{r}</li>
        ))}
      </ul>
      {onPick && (
        <div className="mt-3 flex justify-end">
          <Button type="button" size="sm" onClick={() => onPick(cand)}>Gửi đề nghị cho {cand.name.split(" ").pop()}</Button>
        </div>
      )}
    </li>
  );
}

// Chi tiết đơn + danh sách người thay được gợi ý + nút duyệt / từ chối.
export function LeaveDetailModal({ req, avatar, candidates, loading, onClose, onApprove, onReject, onPick, onRespond, onCancelRequest, onOpenShift }) {
  if (!req) return null;
  const { status } = req;
  const suggesting = (status === "pending" || status === "approved") && !req.openShiftCreated; // đang hiện danh sách gợi ý
  const canPick = status === "approved"; // đơn chưa duyệt thì chỉ xem gợi ý, chưa chọn được

  return (
    <div className="fixed inset-0 z-[45] grid place-items-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
        {/* Đầu thẻ */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-[18px] font-semibold text-slate-900">Đơn xin nghỉ #{req.id}</h2>
            <LeaveStatus status={req.status} />
            <span className="text-[14px] text-slate-600">Gửi lúc {req.createdAt}</span>
          </div>
          <button type="button" onClick={onClose} aria-label="Đóng" className="grid h-9 w-9 place-items-center rounded-md border border-slate-300 hover:bg-slate-50">
            <X size={16} />
          </button>
        </div>

        <div className="grid flex-1 overflow-y-auto md:grid-cols-5 md:divide-x md:divide-slate-200">
          {/* Trái: thông tin đơn */}
          <div className="space-y-5 p-6 md:col-span-2">
            <div className="flex items-center gap-3">
              <img src={avatar} alt="" className="h-12 w-12 rounded-full border border-slate-200 object-cover" />
              <div>
                <p className="font-semibold text-slate-900">{req.employeeName}</p>
                <p className="text-[14px] text-slate-600">{req.employeeId} • {roleLabel(req.roleTag)}</p>
              </div>
            </div>
            <dl className="divide-y divide-slate-200 border-y border-slate-200">
              <Row label="Ngày làm">{req.shiftDate}</Row>
              <Row label="Ca">{req.shiftName} ({req.shiftTime})</Row>
              <Row label="Loại nghỉ">{req.leaveTypeName}</Row>
            </dl>
            <div>
              <p className="text-[14px] font-semibold text-slate-700">Lý do</p>
              <p className="mt-1 text-[15px] text-slate-900">{req.reason}</p>
            </div>
            {req.managerNote && (
              <div>
                <p className="text-[14px] font-semibold text-slate-700">Ghi chú xử lý</p>
                <p className="mt-1 text-[15px] text-slate-900">{req.managerNote}</p>
              </div>
            )}
          </div>

          {/* Phải: người thay thế */}
          <div className="space-y-4 p-6 md:col-span-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[16px] font-semibold text-slate-900">{suggesting ? "Gợi ý người thay (AI)" : "Người thay ca"}</h3>
                {suggesting && <p className="text-[14px] text-slate-600">AI tự đối chiếu kỹ năng, thời gian rảnh và giới hạn 40 giờ mỗi tuần.</p>}
              </div>
              {status === "approved" && !req.openShiftCreated && (
                <Button type="button" variant="outline" size="sm" className="shrink-0 whitespace-nowrap" onClick={onOpenShift}>Tạo ca trực mở</Button>
              )}
            </div>

            {status === "rejected" ? (
              <Notice>Đơn đã bị từ chối nên không cần bố trí người thay.</Notice>
            ) : status === "replacement_confirmed" ? (
              <Notice><b>{req.replacementName}</b> đã xác nhận nhận ca lúc {req.replacementAssignedAt}.</Notice>
            ) : status === "replacement_pending" ? (
              <div className="space-y-3 rounded-lg border border-slate-300 p-4">
                <p className="text-[15px] text-slate-900">
                  Đã gửi đề nghị cho <b>{req.replacementName}</b> ({req.replacementRole}) lúc {req.replacementRequestedAt}. Ca này chưa có người thay cho tới khi {req.replacementName} xác nhận.
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={onCancelRequest}>Rút đề nghị, chọn người khác</Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => onRespond(false)}>Người thay từ chối</Button>
                  <Button type="button" size="sm" onClick={() => onRespond(true)}>Người thay đã nhận</Button>
                </div>
                <p className="text-[13px] text-slate-600">Hai nút “Người thay…” để giả lập phản hồi của nhân viên khi chưa có ứng dụng phía nhân viên.</p>
              </div>
            ) : req.openShiftCreated ? (
              <Notice>Ca trực mở đã được đăng, đang chờ nhân viên khác nhận ca.</Notice>
            ) : loading ? (
              <Loading text="AI đang phân tích lịch rảnh và kỹ năng..." />
            ) : (
              <>
                {!canPick && <Notice>Hãy phê duyệt đơn trước. Sau đó mới gửi đề nghị cho người thay.</Notice>}
                <ul className="space-y-3">
                  {candidates.map((c, i) => <Candidate key={c.id} cand={c} best={i === 0} onPick={canPick ? onPick : undefined} />)}
                </ul>
              </>
            )}
          </div>
        </div>

        {/* Chân thẻ */}
        <div className="flex justify-end gap-3 border-t border-slate-200 px-6 py-3">
          {req.status === "pending" && (
            <>
              <Button type="button" variant="outline" size="lg" onClick={() => onReject(req)}>Từ chối</Button>
              <Button type="button" size="lg" onClick={() => onApprove(req.id)}>Phê duyệt</Button>
            </>
          )}
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Đóng</Button>
        </div>
      </div>
    </div>
  );
}

// Hộp thoại từ chối đơn. Render với key={item.id} để ô lý do được làm trống mỗi lần mở.
export function RejectModal({ item, onClose, onConfirm }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const confirm = () => (reason.trim() ? onConfirm(reason) : setError("Vui lòng nhập lý do để báo cho nhân viên."));

  return (
    <Modal open={!!item} title="Từ chối đơn xin nghỉ" onClose={onClose}>
      <div className="space-y-4 text-[15px]">
        <p className="text-slate-700">
          Đơn của <b className="text-slate-900">{item?.employeeName}</b>. Lý do sẽ được gửi cho nhân viên.
        </p>
        <textarea
          rows={3}
          value={reason}
          onChange={(e) => { setReason(e.target.value); setError(""); }}
          placeholder="Ví dụ: Không thể bố trí người thay kịp ca này."
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
        />
        {error && <p role="alert" className="text-[14px] font-medium text-rose-700">{error}</p>}
        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Hủy</Button>
          <Button type="button" size="lg" onClick={confirm}>Xác nhận từ chối</Button>
        </div>
      </div>
    </Modal>
  );
}

const SHIFTS = { "Ca sáng": "06:00 - 12:00", "Ca chiều": "12:00 - 17:00", "Ca tối": "17:00 - 22:00" };
const DAYS = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
const dateLabel = (iso) => `${DAYS[new Date(`${iso}T00:00`).getDay()]}, ${iso.split("-").reverse().join("/")}`;

const EMPTY = { isoDate: "", shiftName: "Ca sáng", leaveType: "emergency", reason: "" };

// Hộp thoại tạo đơn xin nghỉ. Chỉ render khi đang mở nên form luôn bắt đầu trống.
// onSubmit(đơn) -> Promise; component tự kiểm tra ngày và lý do trước khi gọi.
export function CreateLeaveModal({ employees, onClose, onSubmit }) {
  const [form, setForm] = useState({ ...EMPTY, employeeId: employees[0]?.id });
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    if (!form.isoDate) return setError("Vui lòng chọn ngày xin nghỉ.");
    if (!form.reason.trim()) return setError("Vui lòng nhập lý do xin nghỉ.");
    onSubmit({
      ...form,
      reason: form.reason.trim(),
      shiftDate: dateLabel(form.isoDate),
      shiftTime: SHIFTS[form.shiftName],
      leaveTypeName: LEAVE_TYPES[form.leaveType],
    });
  };

  return (
    <Modal open title="Tạo đơn xin nghỉ" onClose={onClose}>
      <form onSubmit={submit} className="space-y-4 text-[15px]">
        {error && <p role="alert" className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-[14px] text-slate-900">{error}</p>}

        <Field label="Nhân viên xin nghỉ">
          <select value={form.employeeId} onChange={set("employeeId")} className={inputClass}>
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.name} ({emp.id} - {roleLabel(emp.roleTag) || emp.role})</option>
            ))}
          </select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ngày xin nghỉ">
            <input type="date" value={form.isoDate} onChange={set("isoDate")} className={inputClass} />
          </Field>
          <Field label="Ca làm việc">
            <select value={form.shiftName} onChange={set("shiftName")} className={inputClass}>
              {Object.entries(SHIFTS).map(([name, time]) => (
                <option key={name} value={name}>{name} ({time})</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Loại nghỉ">
          <select value={form.leaveType} onChange={set("leaveType")} className={inputClass}>
            <option value="emergency">Nghỉ đột xuất</option>
            <option value="planned">Nghỉ phép cá nhân (đã lên lịch)</option>
          </select>
        </Field>

        <Field label="Lý do xin nghỉ">
          <textarea
            rows={3}
            value={form.reason}
            onChange={set("reason")}
            placeholder="Nhập lý do cụ thể..."
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-[15px] text-slate-900 outline-none placeholder:text-slate-500 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
          />
        </Field>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>Hủy</Button>
          <Button type="submit" size="lg">Tạo đơn</Button>
        </div>
      </form>
    </Modal>
  );
}