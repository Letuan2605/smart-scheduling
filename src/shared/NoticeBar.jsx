/**
 * Tầng: Thành phần dùng chung (Shared Component)
 * Nghiệp vụ: Thanh thông báo một hàng chuẩn kiểu "Ca tiếp theo" (US09, US13)
 * Quy chuẩn thiết kế:
 * - Nền trung tính xám-xanh rất nhạt #F4F7F9, viền mảnh 1px #D9E8F5, bo góc rounded-2xl như card
 * - Chữ nhãn (mặc định "Thông báo") 14px thường màu xám đậm (text-slate-700)
 * - Nội dung 14px thường (font-normal) màu navy #0F172A
 * - Chấm màu tròn h-2.5 w-2.5 trước nội dung theo màu trạng thái
 * - Huy hiệu trạng thái nhỏ (StatusBadge) 12-13px bên phải
 * - Responsive: Trên mobile (<640px) nội dung/huy hiệu tự xuống dòng, không tràn ngang
 */
import { StatusBadge } from "../components/TableKit";
import { NEXT_SHIFT_BAR } from "./shiftColors";

const TONE_DOT_COLORS = {
  warning: "#F59E0B",
  danger: "#E11D48",
  error: "#E11D48",
  success: "#10B981",
  info: "#2B9FCF",
  neutral: "#94A3B8",
};

export default function NoticeBar({
  label = "Thông báo",
  message,
  children,
  dotColor,
  badge,
  badgeTone = "warning",
  action,
  className = "",
  rightContent,
}) {
  const activeDot = dotColor || TONE_DOT_COLORS[badgeTone] || TONE_DOT_COLORS.warning;
  const right = action || rightContent;

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4 rounded-2xl border p-3.5 sm:p-4 shadow-2xs transition-all text-[#0F172A] ${className}`}
      style={{
        backgroundColor: NEXT_SHIFT_BAR.bg,
        borderColor: NEXT_SHIFT_BAR.border,
      }}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        {label && (
          <span className="text-[14px] font-normal text-slate-700 shrink-0">
            {label.endsWith(":") ? label : `${label}:`}
          </span>
        )}
        <div className="flex items-center gap-2 text-[14px] font-normal text-[#0F172A] min-w-0">
          {activeDot && (
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: activeDot }}
              aria-hidden="true"
            />
          )}
          <span className="font-normal break-words sm:truncate">
            {message || children}
          </span>
        </div>
      </div>

      {(badge || right) && (
        <div className="flex items-center gap-3 shrink-0 self-start sm:self-center">
          {right}
          {badge && (
            typeof badge === "string" ? (
              <StatusBadge tone={badgeTone}>{badge}</StatusBadge>
            ) : (
              badge
            )
          )}
        </div>
      )}
    </div>
  );
}
