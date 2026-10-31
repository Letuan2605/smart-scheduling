import { Modal } from "../../../../components/FormKit";
import { Button } from "../../../../components/FormKit";

/**
 * Hộp thoại xác nhận cho nhân viên thôi việc
 */
export default function TerminateEmployeeModal({ open, selected, onClose, onConfirm }) {
  return (
    <Modal open={open} title="Cho nhân viên nghỉ việc" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-[14px] text-slate-700">
          Bạn có chắc muốn cho <b className="text-slate-900">{selected?.name}</b> nghỉ việc? Tài khoản sẽ bị khóa, dữ liệu lịch sử vẫn được giữ lại.
        </p>
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" size="lg" onClick={onClose}>
            Hủy
          </Button>
          <Button type="button" onClick={onConfirm}>
            Xác nhận
          </Button>
        </div>
      </div>
    </Modal>
  );
}
