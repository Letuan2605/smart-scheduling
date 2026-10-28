// Nút dùng chung cho cả web (VIỆC 1 - Màu chủ đạo thống nhất).
// Cách dùng:
//   <Button>Lưu</Button>                              -> nút chính (primary: #3F62C4)
//   <Button variant="secondary">Hủy</Button>          -> nút phụ (viền, nền trắng)
//   <Button variant="outline">Xuất Excel</Button>     -> nút viền primary
//   <Button variant="soft" size="sm">Chi tiết</Button>
//   <Button variant="ghost">Đóng</Button>
//   <Button variant="danger">Xóa</Button>
//   <Button loading>Đang lưu...</Button>
//   <Button icon={<svg .../>}>Thêm</Button>

import React from "react";

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors " +
  "outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4A6FD0] focus-visible:outline-none " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS = {
  primary: "bg-[#3F62C4] text-white hover:bg-[#3452A8] active:scale-[0.99]",
  secondary: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900",
  outline: "border border-[#BFD0F5] bg-white text-[#3452A8] hover:bg-[#EEF3FD]",
  soft: "bg-[#EEF2FB] text-[#314FA4] hover:bg-[#DAE4F8]",
  ghost: "text-[#3B4C70] hover:bg-[#F2F6FC]",
  danger: "bg-[#D64550] text-white hover:bg-[#B93842]",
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
    : typeof icon === "function" || (typeof icon === "object" && icon !== null && icon.$$typeof && !icon.props)
      ? React.createElement(icon, { className: "h-4 w-4", "aria-hidden": "true" })
      : icon;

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
