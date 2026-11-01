import { useEffect, useState } from "react";
import { Modal, Button } from "../../../../components/FormKit";
import { getFutureShiftsForEmployee } from "../../../../services/scheduleService";
import { AlertCircle } from "lucide-react";

/**
 * Hộp thoại xác nhận cho nhân viên thôi việc (US06)
 * Liệt kê rõ các ca chính thức trong tương lai
 */
export default function TerminateEmployeeModal({ open, selected, onClose, onConfirm }) {
  const [futureShifts, setFutureShifts] = useState([]);

  useEffect(() => {
    if (open && selected?.id) {
      const shifts = getFutureShiftsForEmployee(selected.id);
      setFutureShifts(shifts);
    } else {
      setFutureShifts([]);
    }
  }, [open, selected]);

  return (
    <Modal open={open} title="Cho nhân viên nghỉ việc" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[14px] text-slate-700">
          Bạn có chắc muốn cho nhân viên <b className="text-slate-900">{selected?.name}</b> ({selected?.id}) nghỉ việc?
        </p>

        {futureShifts.length > 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-amber-900">
              <AlertCircle size={16} className="text-amber-600 shrink-0" />
              <span>Nhân viên có {futureShifts.length} ca chính thức trong tương lai sẽ chuyển thành Chưa có người:</span>
            </div>
            <ul className="space-y-1.5 pl-6 text-[13px] text-amber-800 list-disc">
              {futureShifts.map((s) => (
                <li key={s.key}>
                  <span className="font-semibold">{s.fullDate || s.date}</span>: {s.shiftName} ({s.time})
                </li>
              ))}
            </ul>
            <p className="text-[12px] text-amber-700 italic pt-1">
              Các ca này sẽ tự động chuyển thành &ldquo;Chưa có người&rdquo; để Quản lý phân công lại.
            </p>
          </div>
        ) : (
          <p className="text-[13px] text-slate-500 italic">
            Nhân viên hiện không có ca trực chính thức nào trong tương lai.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" variant="danger" size="lg" onClick={onConfirm}>
            Xác nhận cho nghỉ việc
          </Button>
        </div>
      </div>
    </Modal>
  );
}
