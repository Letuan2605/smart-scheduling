import React, { forwardRef } from "react";

/**
 * Thành phần Input dùng chung toàn hệ thống Smart Scheduling
 * - Chiều cao chuẩn 44px (h-11)
 * - Nền trắng #FFFFFF
 * - Viền mặc định #CBE3F0, hover đổi màu nhẹ, focus viền 2px #0F172A
 * - Bo góc 12px (rounded-xl)
 * - Nhãn phía trên chữ 14-15px màu xám đậm
 * - Trạng thái lỗi: viền đỏ nhạt và dòng thông báo lỗi bên dưới
 */
const Input = forwardRef(function Input(
  {
    label,
    rightLabel,
    error,
    icon: Icon,
    rightElement,
    className = "",
    id,
    name,
    errorId,
    disabled = false,
    ...props
  },
  ref
) {
  const inputId = id || name || undefined;
  const actualErrorId = errorId || (name ? `${name}-error` : inputId ? `${inputId}-error` : undefined);

  return (
    <div className="w-full">
      {(label || rightLabel) && (
        <div className="mb-1.5 flex items-center justify-between text-[14.5px]">
          {label && (
            <label
              htmlFor={inputId}
              className="font-medium text-slate-700 select-none"
            >
              {label}
            </label>
          )}
          {rightLabel && (
            <div className="text-[13px] text-slate-500">{rightLabel}</div>
          )}
        </div>
      )}

      <div className="relative flex items-center">
        {Icon && (
          <div className="pointer-events-none absolute left-3.5 flex items-center justify-center text-slate-400">
            {React.isValidElement(Icon) ? (
              Icon
            ) : (
              <Icon size={18} className="shrink-0" />
            )}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          name={name}
          disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error && actualErrorId ? actualErrorId : undefined}
          className={`h-11 w-full rounded-xl bg-white text-[14.5px] text-[#0F172A] outline-none placeholder:text-slate-400 transition-all ${
            Icon ? "pl-11" : "pl-3.5"
          } ${rightElement ? "pr-11" : "pr-3.5"} ${
            error
              ? "border border-rose-400 focus:border-2 focus:border-rose-500 focus:ring-0"
              : "border border-[#CBE3F0] hover:border-slate-400 focus:border-2 focus:border-[#0F172A] focus:ring-0"
          } disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed ${className}`}
          {...props}
        />

        {rightElement && (
          <div className="absolute right-3.5 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>

      {error && (
        <p
          id={actualErrorId}
          className="mt-1 text-[12.5px] text-rose-600"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;
