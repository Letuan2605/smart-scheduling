/**
 * Tầng: Thành phần giao diện (Component / Modal)
 * Chức năng: Xem thông tin chi tiết nhân viên, Role_Tag và thời điểm gửi đăng ký lịch rảnh (US09)
 */
import Modal from "../../../../components/Modal";
import Button from "../../../../components/Button";
import { roleLabel, contractLabel } from "../../../../components/PageKit";

function formatDateTime(isoString) {
  if (!isoString) return "Chưa gửi đăng ký";
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    const pad = (n) => String(n).padStart(2, "0");
    const hours = pad(d.getHours());
    const minutes = pad(d.getMinutes());
    const day = pad(d.getDate());
    const month = pad(d.getMonth() + 1);
    const year = d.getFullYear();
    return `${hours}:${minutes} ${day}/${month}/${year}`;
  } catch {
    return isoString;
  }
}

export default function EmployeeDetailModal({ employee, onClose }) {
  if (!employee) return null;

  return (
    <Modal open={Boolean(employee)} title="Chi tiết đăng ký của nhân viên" onClose={onClose}>
      <div className="space-y-4">
        {/* Thông tin định danh */}
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          {employee.avatar ? (
            <img
              src={employee.avatar}
              alt={employee.name}
              className="h-12 w-12 rounded-full object-cover border border-slate-200"
            />
          ) : (
            <div className="grid h-12 w-12 place-items-center rounded-full bg-[#3F62C4] text-base font-bold text-white">
              {employee.name.charAt(0)}
            </div>
          )}
          <div>
            <h3 className="text-base font-bold text-slate-900">{employee.name}</h3>
            <p className="text-xs text-slate-500">Mã NV: {employee.id}</p>
          </div>
        </div>

        {/* Thông tin vai trò & thời điểm gửi */}
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3.5 text-sm">
          <div>
            <span className="text-xs text-slate-500">Vai trò (Role_Tag):</span>
            <p className="font-semibold text-slate-900">{roleLabel(employee.roleTag)} ({employee.roleTag})</p>
          </div>
          <div>
            <span className="text-xs text-slate-500">Hợp đồng:</span>
            <p className="font-semibold text-slate-900">{contractLabel(employee.contract)}</p>
          </div>
          <div className="col-span-2 border-t border-slate-200/60 pt-2.5">
            <span className="text-xs text-slate-500">Trạng thái gửi đăng ký:</span>
            {employee.registered ? (
              <p className="mt-0.5 font-semibold text-emerald-700">
                Đã gửi lúc {formatDateTime(employee.submittedAt)}
              </p>
            ) : (
              <p className="mt-0.5 font-semibold text-amber-700">
                Chưa gửi đăng ký
              </p>
            )}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <Button type="button" variant="outline" size="md" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
}
