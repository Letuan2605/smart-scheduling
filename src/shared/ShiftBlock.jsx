/**
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Component: Khối hiển thị Ca làm việc (ShiftBlock)
 * Bố cục: Nền nhạt + Viền trái dày 4px theo màu ca + Chữ tối rõ ràng
 */

import { Clock } from "lucide-react";
import { getShiftColors } from "./shiftColors";

export default function ShiftBlock({
  shift,
  onClick,
  showRole = true,
  className = "",
  compact = false,
}) {
  const colors = getShiftColors(shift);
  const shiftName = shift?.shiftName || shift?.name || colors.shiftName;
  const startTime = shift?.startTime || shift?.start || "00:00";
  const endTime = shift?.endTime || shift?.end || "00:00";
  const role = shift?.roleTag || shift?.role || "";
  const isLeave = shift?.isLeave || shift?.type === "leave";

  if (isLeave) {
    return (
      <div
        onClick={onClick}
        className={`rounded-xl border border-purple-200 bg-purple-50/90 p-2.5 transition-all text-left ${
          onClick ? "cursor-pointer hover:bg-purple-100 hover:shadow-xs active:scale-[0.99]" : ""
        } ${className}`}
        style={{ borderLeftWidth: "4px", borderLeftColor: "#9333EA" }}
      >
        <div className="flex items-center gap-1.5 text-purple-900">
          <span className="text-[14px]">🏖️</span>
          <span className="font-semibold text-[15px]">Nghỉ phép</span>
        </div>
        {shift?.reason && (
          <p className="mt-1 text-[13px] text-purple-700 italic truncate">{shift.reason}</p>
        )}
      </div>
    );
  }

  return (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onClick(); } } : undefined}
      className={`rounded-xl border border-slate-200/80 ${
        compact ? "p-1.5 sm:p-2" : "p-2.5 sm:p-3"
      } transition-all text-left ${
        onClick
          ? "cursor-pointer hover:shadow-sm hover:brightness-[0.98] active:scale-[0.99] focus-visible:ring-2 focus-visible:ring-[#4A6FD0] focus-visible:outline-none"
          : ""
      } ${className}`}
      style={{
        borderLeftWidth: "4px",
        borderLeftColor: colors.border,
        backgroundColor: colors.bg,
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span
          className="text-[16px] font-medium leading-snug"
          style={{ color: colors.text }}
        >
          {shiftName}
        </span>
        {shift?.status && (
          <span className="text-[12px] font-medium text-slate-500">
            {shift.status === "ongoing"
              ? "Đang diễn ra"
              : shift.status === "completed"
                ? "Đã xong"
                : ""}
          </span>
        )}
      </div>

      <div className="mt-1 flex items-center gap-1 text-[15px] font-normal text-slate-700 tabular-nums">
        <Clock className="w-4 h-4 text-slate-400 shrink-0" />
        <span>{startTime} – {endTime}</span>
      </div>

      {showRole && role && (
        <div className="mt-2 pt-1 border-t border-slate-200/60">
          <span
            className="inline-block rounded-md px-2 py-0.5 text-[13px] font-medium"
            style={{ backgroundColor: colors.badgeBg, color: colors.badgeText }}
          >
            {role}
          </span>
        </div>
      )}
    </div>
  );
}
