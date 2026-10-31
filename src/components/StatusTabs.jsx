import { NavLink } from "react-router-dom";

// Hàng tab dùng chung (StatusTabs) - Hỗ trợ cả Tab trạng thái (button) và Tab điều hướng (NavLink)
// Variant mặc định là "pill" cho các tab lọc trong card; variant="underline" dùng cho tab chức năng đầu trang.
export default function StatusTabs({
  tabs = [],
  value,
  onChange,
  counts = {},
  variant = "pill",
  className = "",
}) {
  if (variant === "pill") {
    return (
      <div className={`inline-flex flex-wrap rounded-xl border border-slate-200 bg-slate-100/70 p-1 text-[14px] ${className}`}>
        {tabs.map((item) => {
          const id = Array.isArray(item) ? item[0] : item.id ?? item.value ?? item.to;
          const label = Array.isArray(item) ? item[1] : item.label;
          const count = counts?.[id];
          const isLink = Boolean(item.to);

          if (isLink) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end
                className={({ isActive }) =>
                  `flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all ${
                    isActive
                      ? "bg-[#CBE3F0] text-[#0F172A] font-semibold shadow-2xs"
                      : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                  }`
                }
              >
                <span>{label}</span>
                {count != null && (
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {count}
                  </span>
                )}
              </NavLink>
            );
          }

          const active = value === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => onChange?.(id)}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-all ${
                active
                  ? "bg-[#CBE3F0] text-[#0F172A] font-semibold shadow-2xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
              }`}
            >
              <span>{label}</span>
              {count != null && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    active ? "bg-white text-[#0F172A] shadow-2xs" : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Variant "underline" chuẩn Manager:
  // - Xếp ngang, chữ 14.5px font-medium
  // - Tab active: border-b-2 border-[#0F172A], chữ navy đậm vừa #0F172A
  // - Tab inactive: border-b-2 border-transparent, chữ xám đậm text-slate-600, hover chữ navy + gạch mờ #CBE3F0
  // - Viền đáy 1px #E5ECF1 chạy hết chiều ngang, không viền bao/nền/pill
  // - Số đếm là chữ nhỏ xám cạnh nhãn
  // - Cuộn ngang độc lập khi hẹp
  const itemBase =
    "relative inline-flex items-center gap-1.5 pb-3 pt-1 text-[15px] whitespace-nowrap transition-colors outline-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A] focus-visible:rounded-xs cursor-pointer -mb-px";
  const activeClass = "border-b-2 border-[#0F172A] font-semibold text-[#0F172A]";
  const inactiveClass = "border-b-2 border-transparent text-slate-600 hover:text-[#0F172A] hover:border-[#CBE3F0]";

  return (
    <div
      role="tablist"
      className={`flex items-center gap-6 border-b border-[#E5ECF1] w-full min-w-0 max-w-full overflow-x-auto [scrollbar-width:none] ${className}`}
    >
      {tabs.map((item) => {
        const id = Array.isArray(item) ? item[0] : item.id ?? item.value ?? item.to;
        const label = Array.isArray(item) ? item[1] : item.label;
        const count = counts?.[id];
        const isLink = Boolean(item.to);

        if (isLink) {
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `${itemBase} ${isActive ? activeClass : inactiveClass}`
              }
            >
              <span>{label}</span>
              {count != null && (
                <span className="text-[12px] font-normal text-slate-500">
                  ({count})
                </span>
              )}
            </NavLink>
          );
        }

        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange?.(id)}
            className={`${itemBase} ${active ? activeClass : inactiveClass}`}
          >
            <span>{label}</span>
            {count != null && (
              <span className="text-[12px] font-normal text-slate-500">
                ({count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
