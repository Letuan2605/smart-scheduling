// Bộ lọc dạng thẻ chọn (Dropdown) dùng chung cho các thanh công cụ (Toolbar)
// Chuẩn chiều cao h-9, chiều rộng mặc định w-44 theo UI_RULES
export default function FilterSelect({ label, value, onChange, options = [], className = "w-44" }) {
  const hasAll = options.some((o) => (typeof o === "object" ? o.value : o) === "all");
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] text-slate-800 outline-none focus:border-[#3F62C4] focus:outline-none focus:ring-2 focus:ring-[#3F62C4]/15 ${className}`}
    >
      {!hasAll && <option value="all">Tất cả {label ? label.toLowerCase() : ""}</option>}
      {options.map((opt) => {
        const val = typeof opt === "object" ? opt.value : opt;
        const lbl = typeof opt === "object" ? opt.label : opt;
        return (
          <option key={val} value={val}>
            {lbl}
          </option>
        );
      })}
    </select>
  );
}
