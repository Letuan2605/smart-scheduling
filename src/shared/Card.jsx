/**
 * Thành phần Card dùng chung toàn hệ thống Smart Scheduling
 * - Nền trắng #FFFFFF
 * - Bo tròn lớn (rounded-2xl)
 * - Viền mảnh border-slate-200/90
 * - Nổi trên nền #F4F7F9
 */
export default function Card({
  title,
  subtitle,
  action,
  children,
  className = "",
  ...props
}) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-sm transition-all ${className}`}
      {...props}
    >
      {(title || action) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {typeof title === "string" ? (
              <h2 className="text-[15.5px] font-semibold text-[#0F172A]">{title}</h2>
            ) : (
              title
            )}
            {subtitle && (
              <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
