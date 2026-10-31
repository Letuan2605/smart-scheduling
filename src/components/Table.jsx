// columns: [{ key, label, align?: "left" | "center" | "right", width?: string | number, render?: (row) => ..., className?: string }]
// rows: [{ id, ... }]
// footer?: object cùng shape với columns (giá trị đã format sẵn), hiện dòng "Tổng cộng" trong <tfoot>
// onRowClick?: (row) => void      bấm cả dòng (dòng sẽ có con trỏ tay + hiệu ứng hover)
// minWidth?: number               độ rộng tối thiểu, bảng cuộn ngang khi màn hình hẹp
// variant?: "default" | "clean"   "clean" = kiểu mới của các trang Chấm công, Giờ làm (đầu bảng xám nhạt, chữ 14px)
//                                 không truyền thì giữ nguyên giao diện cũ, các trang đang dùng Table không bị đổi.
export default function Table({
  columns = [],
  rows = [],
  footer,
  maxHeight,
  onRowClick,
  minWidth,
  variant = "default",
  rowClassName,
  rowAriaLabel,
}) {
  const safeColumns = Array.isArray(columns) ? columns : [];
  const safeRows = Array.isArray(rows) ? rows : [];
  const alignClass = (c) => {
    if (c.align === "center") return "text-center";
    if (c.align === "right") return "text-right";
    return "text-left";
  };
  const clean = variant === "clean";

  const wrapStyle = maxHeight ? { maxHeight, overflowY: "auto" } : undefined;
  const tableStyle = minWidth ? { minWidth } : undefined;

  // ---------- kiểu mới ----------
  if (clean) {
    const last = safeColumns.length - 1;
    return (
      <div className="overflow-x-auto rounded-2xl border border-slate-200/90 shadow-2xs" style={wrapStyle}>
        <table className="w-full text-[14px]" style={tableStyle}>
          <thead>
            <tr className="bg-slate-50/80 border-b border-slate-200/80">
              {safeColumns.map((c, i) => (
                <th
                  key={c.key}
                  style={c.width ? { width: c.width } : undefined}
                  className={`whitespace-nowrap bg-slate-50/80 px-4 py-3.5 text-[13px] font-semibold text-slate-600 ${alignClass(c)} ${
                    i === 0 ? "rounded-tl-2xl" : ""
                  } ${i === last ? "rounded-tr-2xl" : ""} ${maxHeight ? "sticky top-0 z-10" : ""}`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[14px] text-slate-800">
            {safeRows.map((row, i) => (
              <tr
                key={row.id ?? i}
                tabIndex={onRowClick ? 0 : undefined}
                role={onRowClick ? "button" : undefined}
                aria-label={rowAriaLabel ? rowAriaLabel(row) : (onRowClick ? "Xem chi tiết" : undefined)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                onKeyDown={onRowClick ? (e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onRowClick(row);
                  }
                } : undefined}
                className={`transition-colors ${
                  onRowClick
                    ? "cursor-pointer hover:bg-slate-50/80 focus-visible:outline-none focus-visible:bg-slate-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0F172A]"
                    : "cursor-default"
                } ${rowClassName ? rowClassName(row) : row.className ?? ""}`}
              >
                {safeColumns.map((c) => (
                  <td
                    key={c.key}
                    style={c.width ? { width: c.width } : undefined}
                    className={`px-4 py-3.5 align-middle ${alignClass(c)} ${c.className ?? ""}`}
                  >
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          {footer && (
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-900">
                {safeColumns.map((c) => (
                  <td
                    key={c.key}
                    style={c.width ? { width: c.width } : undefined}
                    className={`px-4 py-3.5 align-middle tabular-nums ${alignClass(c)}`}
                  >
                    {footer[c.key] ?? ""}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    );
  }

  // ---------- kiểu cũ (giữ nguyên) ----------
  return (
    <div className="overflow-x-auto" style={wrapStyle}>
      <table className="w-full border-collapse text-sm" style={tableStyle}>
        <thead>
          <tr>
            {safeColumns.map((c) => (
              <th
                key={c.key}
                style={c.width ? { width: c.width } : undefined}
                className={`whitespace-nowrap px-3 py-2.5 text-[12px] font-semibold text-[#59667a] ${alignClass(c)}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {safeRows.map((row, i) => (
            <tr
              key={row.id ?? i}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
              className={`${i % 2 === 0 ? "bg-white" : "bg-[#fafbfe]"} ${onRowClick ? "cursor-pointer" : "cursor-default"}`}
            >
              {safeColumns.map((c) => (
                <td
                  key={c.key}
                  style={c.width ? { width: c.width } : undefined}
                  className={`px-3 py-3 align-middle text-[12px] text-[#2e384a] ${alignClass(c)}`}
                >
                  {c.render ? c.render(row) : row[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && (
          <tfoot>
            <tr className="border-t-2 border-slate-200 bg-[#fafbfe] font-semibold text-[#141f33]">
              {safeColumns.map((c) => (
                <td
                  key={c.key}
                  style={c.width ? { width: c.width } : undefined}
                  className={`px-3 py-3 align-middle text-[12px] ${alignClass(c)}`}
                >
                  {footer[c.key] ?? ""}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
}
