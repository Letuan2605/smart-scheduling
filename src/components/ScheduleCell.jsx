/**
 * Tầng: Thành phần dùng chung (Component / ScheduleCell)
 * Chức năng: Thẻ ô ca và tiêu đề ngày dùng chung cho Lịch tuần và Lưới chấm công
 * Quy tắc:
 * - Header ngày: Thứ + DD/MM
 * - Thẻ ca: rounded-lg border p-2 text-[12px]
 * - Ca sáng: sky, ca chiều: amber, ca tối: purple
 * - Ô thiếu người: border-dashed border-rose-300 bg-rose-50/60 text-rose-700
 * - Tên nhân viên: thẻ nhỏ kèm Role_Tag
 */

/**
 * Ô tiêu đề ngày cho hàng đầu của bảng lịch/chấm công
 */
export function DayHeaderCell({ label, date, isToday, isWeekend, className = "" }) {
  return (
    <th
      className={`sticky top-0 z-20 border-b border-slate-200 px-1 py-2 text-center ${
        isToday ? "bg-[#EEF2FB]" : "bg-white"
      } ${className}`}
    >
      <span className={`block text-[12px] font-semibold ${isWeekend ? "text-rose-500" : "text-slate-700"}`}>
        {label}
      </span>
      {date && <span className="block text-[11px] font-normal text-slate-500">{date}</span>}
    </th>
  );
}

/**
 * Thẻ nhân viên thu nhỏ kèm vai trò (Role_Tag)
 */
export function EmployeeRoleTag({ name, roleTag, id }) {
  return (
    <span className="inline-flex items-center gap-1 rounded border border-slate-200/80 bg-white/90 px-1.5 py-0.5 text-[11px] font-medium text-slate-700 shadow-2xs">
      <span>{name}</span>
      {(roleTag || id) && (
        <span className="text-[10px] text-slate-400">({roleTag || id})</span>
      )}
    </span>
  );
}

const SHIFT_THEMES = {
  morning: "border-sky-200 bg-sky-50 text-sky-800 hover:border-sky-300",
  afternoon: "border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300",
  evening: "border-purple-200 bg-purple-50 text-purple-800 hover:border-purple-300",
};

/**
 * Thẻ ca làm việc trong lưới lịch tuần
 */
export function ScheduleShiftCard({
  shiftId = "morning",
  name,
  start,
  end,
  isUnderstaffed = false,
  missingCount = 0,
  onClick,
}) {
  if (isUnderstaffed) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="group relative flex h-11 w-full flex-col items-center justify-center rounded-lg border border-dashed border-rose-300 bg-rose-50/60 p-1 text-center text-rose-700 transition hover:bg-rose-100"
      >
        <span className="text-[11px] font-semibold">{name || "Ca trực"}</span>
        <span className="text-[10px] font-bold text-rose-600">Thiếu {missingCount} NV</span>
      </button>
    );
  }

  const theme = SHIFT_THEMES[shiftId] || SHIFT_THEMES.morning;

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative flex h-11 w-full flex-col items-center justify-center rounded-lg border p-1 text-center transition hover:shadow-xs active:scale-95 ${theme}`}
    >
      <span className="text-[11px] font-bold tracking-tight">{name}</span>
      {start && end && (
        <span className="text-[9px] tabular-nums text-slate-500">
          {start}-{end}
        </span>
      )}
    </button>
  );
}

/**
 * Ô trống không có ca làm
 */
export function EmptyShiftCell() {
  return (
    <div className="flex h-11 w-full items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/40 text-[11px] text-slate-300">
      —
    </div>
  );
}

const ATTENDANCE_CELL_THEMES = {
  "On-Time": "border-emerald-200 bg-emerald-50 text-emerald-800",
  Late: "border-amber-200 bg-amber-50 text-amber-800",
  "Early-Departure": "border-sky-200 bg-sky-50 text-sky-800",
  Absent: "border-rose-200 bg-rose-50 text-rose-700",
  "Missing-Checkout": "border-purple-200 bg-purple-50 text-purple-800",
  "On-Leave": "border-purple-200 bg-purple-50 text-purple-800",
  "In-Progress": "border-[#3F62C4]/30 bg-[#EEF2FB] text-[#314FA4]",
  Upcoming: "border-slate-200 bg-slate-50 text-slate-600",
};

/**
 * Ô chấm công trong Lưới chấm công (AttendanceGrid)
 */
export function AttendanceCellCard({ r, dim, onSelect }) {
  const missing = r.status === "Missing-Checkout";
  const absent = r.status === "Absent";
  const upcoming = r.status === "Upcoming";
  const onLeave = r.status === "On-Leave";
  const inProgress = r.status === "In-Progress";

  const tip = [
    `Ca ${r.shiftName} (${r.scheduled})`,
    absent
      ? "Vắng mặt"
      : upcoming
      ? "Chưa diễn ra"
      : onLeave
      ? "Nghỉ phép"
      : `Vào ${r.checkIn || "—"} • Ra ${r.checkOut || "—"}`,
    r.status,
    r.adjusted ? "Đã chỉnh sửa" : null,
    r.locked ? "Bản ghi đã khóa" : "Bấm để điều chỉnh",
  ]
    .filter(Boolean)
    .join(" • ");

  const theme = ATTENDANCE_CELL_THEMES[r.status] || "border-slate-200 bg-slate-50 text-slate-700";

  return (
    <button
      type="button"
      onClick={() => onSelect?.(r)}
      disabled={r.locked}
      title={tip}
      className={`relative h-12 w-full rounded-lg border p-1 text-[10px] leading-tight transition ${theme} ${
        dim ? "opacity-25" : ""
      } ${r.locked ? "cursor-not-allowed opacity-60" : "hover:ring-2 hover:ring-[#3F62C4]/30"}`}
    >
      {absent ? (
        <span className="block text-[11px] font-semibold">Vắng</span>
      ) : upcoming ? (
        <span className="block text-[10px] font-medium text-slate-500">Chưa bắt đầu</span>
      ) : onLeave ? (
        <span className="block text-[11px] font-semibold text-purple-700">Nghỉ</span>
      ) : (
        <>
          <span className="block text-[11px] font-semibold">{r.checkIn || (inProgress ? "Chờ vào" : "--:--")}</span>
          <span className="block opacity-80">{r.checkOut || (inProgress ? "Đang làm" : missing ? "?" : "")}</span>
        </>
      )}
      {r.adjusted && <span className="absolute right-1 top-0.5 text-[9px] opacity-70">✎</span>}
    </button>
  );
}
