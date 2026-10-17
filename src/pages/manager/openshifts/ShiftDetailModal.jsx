import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { Person, StatusPill } from "../../../components/Tablekit";
import { formatMoney } from "../../../utils/format";
import { dayLabel, getCancelRule, getEditRule, statusOf } from "../../../utils/openShiftRules";
import { STATUS } from "./openShiftData";

// Chi tiết ca trực mở: thông tin ca + danh sách nhân viên đã nhận ca (theo thứ tự nhận).
// Nhân viên tự bấm "Nhận ca" (ai nhận trước được trước) nên quản lý chỉ xem, không duyệt.
// Nút Sửa / Hủy ca nằm ở cuối hộp thoại, bị khóa kèm lý do nếu không được phép.

function Info({ label, children }) {
  return (
    <div>
      <p className="text-[13px] text-slate-600">{label}</p>
      <p className="font-medium text-slate-900">{children}</p>
    </div>
  );
}

const fmtTime = (iso) => {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

export default function ShiftDetailModal({ shift, onClose, onEdit, onCancel }) {
  const status = shift ? statusOf(shift) : "open";
  const edit = shift && getEditRule(shift);
  const cancel = shift && getCancelRule(shift);

  return (
    <Modal open={!!shift} title="Chi tiết ca trực mở" onClose={onClose}>
      {shift && (
        <div className="space-y-5 text-[15px]">
          <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-3">
            <Info label="Ngày">{dayLabel(shift.date)}</Info>
            <Info label="Ca">{shift.shiftName} ({shift.startTime} – {shift.endTime})</Info>
            <Info label="Role_Tag">{shift.role}</Info>
            <Info label="Đã nhận / Cần">{shift.claims.length} / {shift.needed} người</Info>
            <Info label="Tiền thưởng">{shift.bonus > 0 ? formatMoney(shift.bonus) : "Không có"}</Info>
            <div>
              <p className="mb-1 text-[13px] text-slate-600">Trạng thái</p>
              <StatusPill hex={STATUS[status].hex}>{STATUS[status].label}</StatusPill>
            </div>
          </div>

          {shift.note && (
            <p className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-[14px] text-slate-900">
              <span className="text-slate-600">Ghi chú: </span>{shift.note}
            </p>
          )}

          {status !== "open" && (
            <p className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-[14px] text-slate-900">
              {status === "filled" && "Ca đã có đủ người nhận."}
              {status === "closed" && "Ca đã quá giờ bắt đầu, không còn nhận ca."}
              {status === "cancelled" && "Ca đã bị hủy, chỉ để xem lịch sử."}
            </p>
          )}

          <div>
            <h3 className="mb-1 text-[15px] font-semibold text-slate-900">Nhân viên đã nhận ca ({shift.claims.length})</h3>
            {shift.claims.length === 0 ? (
              <p className="py-6 text-center text-[14px] text-slate-500">Chưa có nhân viên nào nhận ca này.</p>
            ) : (
              <ul className="divide-y divide-slate-200 border-y border-slate-200">
                {shift.claims.map((c, i) => (
                  <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <Person name={c.name} sub={`${c.employeeId} • ${c.phone}`} />
                    <span className="text-[13px] text-slate-600">
                      Người nhận thứ {i + 1} • {fmtTime(c.claimedAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {status === "open" && <p className="mt-2 text-[13px] text-slate-600">Nhân viên đủ điều kiện tự bấm “Nhận ca”; ai nhận trước được trước. Đủ {shift.needed} người thì ca tự đóng.</p>}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-3">
              <Button type="button" variant="outline" size="lg" disabled={!edit.allowed} title={edit.allowed ? undefined : edit.reason} onClick={() => onEdit(shift)}>Sửa ca</Button>
              <Button type="button" variant="outline" size="lg" disabled={!cancel.allowed} title={cancel.allowed ? undefined : cancel.reason} onClick={() => onCancel(shift)}>Hủy ca</Button>
            </div>
            <Button type="button" size="lg" onClick={onClose}>Đóng</Button>
          </div>
          {!cancel.allowed && <p className="text-[13px] text-slate-600">{cancel.reason}</p>}
          {edit.allowed && edit.locked && <p className="text-[13px] text-slate-600">{edit.reason}</p>}
        </div>
      )}
    </Modal>
  );
}