/**
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Component: Modal chi tiết ca làm việc (ShiftModal)
 * Bố cục: Nền nhạt và viền trái 4px theo màu ca + Các nút hành động chuẩn
 */

import { Clock, Calendar, UserRound } from "lucide-react";
import Modal from "../components/Modal";
import Button from "../components/Button";
import { getShiftColors } from "./shiftColors";
import { roleLabel } from "../components/PageKit";

export default function ShiftModal({
  shift,
  onClose,
  onExchange,
  onLeave,
  isStaff = true,
}) {
  if (!shift) return null;

  const colors = getShiftColors(shift);
  const isLeave = shift.isLeave || shift.type === "leave";

  return (
    <Modal
      open={Boolean(shift)}
      onClose={onClose}
      title={isLeave ? "Chi tiết ngày nghỉ phép" : "Chi tiết ca làm việc"}
      maxWidth="max-w-lg"
    >
      <div className="space-y-4 text-left py-1">
        {isLeave ? (
          <div className="rounded-xl border border-purple-200 bg-purple-50/80 p-4 space-y-2.5">
            <p className="text-[17px] font-bold text-purple-900">
              🏖️ {shift.title || "Nghỉ phép"}
            </p>
            <p className="text-[14px] text-purple-800">
              Ngày nghỉ: <span className="font-semibold">{shift.isoDate || shift.date}</span>
            </p>
            <p className="text-[14px] text-purple-800">
              Loại nghỉ: <span className="font-semibold">{shift.leaveTypeName || "Nghỉ phép cá nhân"}</span>
            </p>
            {shift.reason && (
              <p className="text-[13.5px] text-purple-700 italic">
                Lý do: {shift.reason}
              </p>
            )}
          </div>
        ) : (
          <div
            className="rounded-xl border border-slate-200 p-4 space-y-3"
            style={{
              borderLeftWidth: "4px",
              borderLeftColor: colors.border,
              backgroundColor: colors.bg,
            }}
          >
            <div className="flex items-center justify-between">
              <span
                className="inline-flex items-center justify-center rounded px-2.5 py-0.5 text-[12.5px] font-semibold"
                style={{ backgroundColor: colors.badgeBg, color: colors.text }}
              >
                {colors.shiftName}
              </span>
              <span className="text-[13px] font-medium text-slate-600">
                {shift.status === "ongoing"
                  ? "Đang diễn ra"
                  : shift.status === "completed"
                    ? "Đã hoàn thành"
                    : "Sắp tới"}
              </span>
            </div>

            <div>
              <h4 className="text-[18px] font-bold text-slate-900">
                Ca {shift.shiftName || colors.name}
              </h4>
              <div className="mt-1 flex items-center gap-1.5 text-[15px] text-slate-700 font-medium tabular-nums">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>{shift.startTime} – {shift.endTime}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200/60 space-y-1.5 text-[14px] text-slate-700">
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Ngày: <strong className="text-slate-900">{shift.dateVn || shift.date}</strong></span>
              </p>
              <p className="flex items-center gap-2">
                <UserRound className="w-4 h-4 text-slate-400" />
                <span>Vai trò: <strong className="text-slate-900">{roleLabel(shift.roleTag || shift.role)}</strong></span>
              </p>
            </div>
          </div>
        )}

        {/* CÁC NÚT HÀNH ĐỘNG DƯỚI MODAL */}
        <div className="pt-3 flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-100">
          {!isLeave && isStaff && shift.status !== "completed" && (
            <>
              {onExchange && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onExchange(shift);
                  }}
                >
                  Yêu cầu đổi ca
                </Button>
              )}
              {onLeave && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    onClose();
                    onLeave(shift);
                  }}
                >
                  Xin nghỉ
                </Button>
              )}
            </>
          )}
          <Button type="button" variant="primary" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
}
