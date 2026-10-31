// Nút dùng chung cho cả web (VIỆC 1 - Màu chủ đạo thống nhất).
// Cách dùng:
//   <Button>Lưu</Button>                              -> nút chính (primary: #0F172A)
//   <Button variant="secondary">Hủy</Button>          -> nút phụ (viền, nền trắng)
//   <Button variant="outline">Xuất Excel</Button>     -> nút viền primary
//   <Button variant="soft" size="sm">Chi tiết</Button>
//   <Button variant="ghost">Đóng</Button>
//   <Button variant="danger">Xóa</Button>
//   <Button loading>Đang lưu...</Button>
//   <Button icon={<svg .../>}>Thêm</Button>

import React from "react";
import {
  Plus,
  Check,
  ArrowRight,
  Send,
  History,
  UserPlus,
  RefreshCw,
  X,
  Calendar,
  Search,
  SlidersHorizontal,
} from "lucide-react";

const ICON_MAP = {
  plus: Plus,
  add: Plus,
  check: Check,
  arrow: ArrowRight,
  send: Send,
  history: History,
  userPlus: UserPlus,
  refresh: RefreshCw,
  close: X,
  x: X,
  calendar: Calendar,
  search: Search,
  filter: SlidersHorizontal,
};

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all cursor-pointer " +
  "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] focus-visible:outline-none " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  primary: "bg-[#0F172A] text-white hover:bg-[#1E293B] shadow-2xs active:scale-[0.99]",
  secondary: "border border-slate-200 bg-white text-[#0F172A] hover:bg-slate-50 hover:text-black shadow-2xs",
  outline: "border border-slate-300 bg-white text-[#0F172A] hover:bg-[#F4F7F9] shadow-2xs",
  soft: "bg-[#CBE3F0] text-[#0F172A] hover:bg-[#B7D6E7]",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-[#0F172A]",
  danger: "bg-[#D64550] text-white hover:bg-[#B93842] shadow-2xs",
};

const SIZES = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-9 px-3.5 text-[13.5px]",
  lg: "h-10 px-4 text-[14px]",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  icon = null,
  className = "",
  disabled = false,
  children,
  ...props
}) {
  const renderedIcon = React.isValidElement(icon)
    ? icon
    : typeof icon === "string" && ICON_MAP[icon]
      ? React.createElement(ICON_MAP[icon], { className: "h-4 w-4 shrink-0", "aria-hidden": "true" })
      : typeof icon === "function" || (typeof icon === "object" && icon !== null && icon.$$typeof && !icon.props)
        ? React.createElement(icon, { className: "h-4 w-4 shrink-0", "aria-hidden": "true" })
        : null;

  return (
    <button
      className={`${BASE} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size] ?? SIZES.md} ${className}`}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" aria-hidden="true" />
      ) : (
        renderedIcon
      )}
      {children}
    </button>
  );
}
