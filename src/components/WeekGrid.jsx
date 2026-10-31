import { useMemo } from "react";
import { getNow } from "../utils/dateUtils";
import { DayHeaderCell } from "./ScheduleCell";

// Tầng: Thành phần dùng chung (Component / WeekGrid)
// Chức năng: Bảng dạng lịch ma trận theo ngày dùng chung cho Chấm công, Khả năng làm việc, v.v. (UI_RULES)
// Quy tắc:
// - Tiêu đề ngày 2 dòng (T2 / 19/10), cuối tuần chữ đỏ, hôm nay nền nhạt
// - Ô nhân viên: tên đậm + dòng nhỏ "NV001 • Vai trò" (không dùng ảnh)
// - Cột cố định (sticky left), cuộn ngang trong khung viền bo
// - Các cột tổng hợp bên phải (Số ca, Giờ làm, Ca rảnh, Ca bận...)

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const pad = (n) => String(n).padStart(2, "0");

export default function WeekGrid({
  days = [],
  employees = [],
  renderCell,
  summaryColumns = [],
  legend = null,
  emptyCell = "—",
  employeeWidth = 200,
  dayMinWidth = 64,
  maxHeight = null,
  onEmployeeClick = null,
  className = "",
}) {
  const today = useMemo(() => {
    const now = getNow();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }, []);

  // Chuẩn hóa danh sách ngày (hỗ trợ mảng string "YYYY-MM-DD" hoặc mảng object)
  const normalizedDays = useMemo(() => {
    return days.map((d, index) => {
      if (typeof d === "string") {
        const dt = new Date(`${d}T00:00:00`);
        const wd = dt.getDay();
        return {
          iso: d,
          label: WEEKDAYS[wd],
          dateStr: `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}`,
          isToday: d === today,
          isWeekend: wd === 0 || wd === 6,
          dayIndex: index,
        };
      }
      return {
        ...d,
        iso: d.iso || d.dateIso || d.date,
        label: d.label || d.dayName,
        dateStr: d.dateStr || d.dateVn,
        isToday: d.isToday ?? (d.iso === today),
        isWeekend: d.isWeekend ?? (d.dayIndex === 6),
        dayIndex: d.dayIndex !== undefined ? d.dayIndex : index,
      };
    });
  }, [days, today]);

  // Tính toán minWidth của toàn bảng
  const totalSummaryWidth = useMemo(() => {
    return summaryColumns.reduce((sum, col) => sum + (col.width || 76), 0);
  }, [summaryColumns]);

  const tableMinWidth = employeeWidth + totalSummaryWidth + normalizedDays.length * dayMinWidth;

  return (
    <div className={`overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xs ${className}`}>
      {/* Hàng chú thích màu sắc trạng thái */}
      {legend && (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 border-b border-slate-100 bg-slate-50/50 px-4 py-2.5 text-xs text-slate-600">
          {legend}
        </div>
      )}

      {/* Khung cuộn bảng */}
      <div
        className="overflow-auto"
        style={maxHeight ? { maxHeight } : undefined}
      >
        <table
          className="w-full table-fixed border-separate border-spacing-0 text-xs"
          style={{ minWidth: tableMinWidth }}
        >
          <thead>
            <tr>
              {/* Cột 1: Nhân viên cố định */}
              <th
                style={{ width: employeeWidth }}
                className="sticky left-0 top-0 z-30 border-b border-r border-slate-200 bg-white px-4 py-2.5 text-left text-[13px] font-semibold text-slate-700"
              >
                Nhân viên
              </th>

              {/* Các cột ngày */}
              {normalizedDays.map((d) => (
                <DayHeaderCell
                  key={d.iso}
                  label={d.label}
                  date={d.dateStr}
                  isToday={d.isToday}
                  isWeekend={d.isWeekend}
                />
              ))}

              {/* Các cột tổng hợp bên phải */}
              {summaryColumns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  style={{ width: col.width || 76 }}
                  className={`sticky top-0 z-20 border-b border-slate-200 bg-white px-2 py-2.5 text-center text-[13px] font-semibold text-slate-700 ${
                    idx === 0 ? "border-l" : ""
                  }`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id} className="transition-colors hover:bg-slate-50/60">
                {/* Cột thông tin nhân viên: Tên + "NV001 • Vai trò" */}
                <td className="sticky left-0 z-10 border-b border-r border-slate-100 bg-white px-4 py-2 text-left">
                  <div className="min-w-0">
                    <span
                      onClick={onEmployeeClick ? () => onEmployeeClick(emp) : undefined}
                      className={`block text-[13px] font-medium text-[#141f33] truncate ${
                        onEmployeeClick ? "cursor-pointer hover:text-[#3F62C4] hover:underline" : ""
                      }`}
                      title={emp.name}
                    >
                      {emp.name}
                    </span>
                    <span className="block text-[11px] text-slate-400 truncate">
                      {emp.id}
                      {(emp.role || emp.roleTag) ? ` • ${emp.role || emp.roleTag}` : ""}
                    </span>
                  </div>
                </td>

                {/* Các ô ngày */}
                {normalizedDays.map((d, index) => {
                  const cellContent = renderCell ? renderCell(emp, d, index) : null;
                  return (
                    <td
                      key={d.iso}
                      className={`border-b border-slate-100 p-1 ${d.isToday ? "bg-[#D9E8F5]/50" : ""}`}
                    >
                      {cellContent || (
                        <div className="flex h-12 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/40 text-[11px] text-slate-300">
                          {emptyCell}
                        </div>
                      )}
                    </td>
                  );
                })}

                {/* Các cột tổng hợp */}
                {summaryColumns.map((col, idx) => (
                  <td
                    key={col.key || idx}
                    className={`border-b border-slate-100 px-2 py-2 text-center tabular-nums ${
                      idx === 0 ? "border-l" : ""
                    } ${col.cellClassName || "text-[#2e384a]"}`}
                  >
                    {col.render ? col.render(emp) : emp[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
