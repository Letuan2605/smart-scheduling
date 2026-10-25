import { useMemo } from "react";
import { AttendanceCellCard } from "./ScheduleCell";
import WeekGrid from "./WeekGrid";

// US22-22 - Bảng chấm công dạng lưới: mỗi hàng một nhân viên, mỗi cột một ngày.
// Tái sử dụng component lưới WeekGrid dùng chung theo UI_RULES.
// Ô tô màu theo trạng thái, hiện giờ vào/ra; bấm vào ô để điều chỉnh (US23).
// Cột "Nhân viên" và hàng ngày dính khi cuộn. Tối đa 31 ngày.

const MAX_DAYS = 31;
const COL_NAME = 200;
const COL_SHIFTS = 72;
const COL_HOURS = 84;
const COL_DAY_MIN = 64;

// Màu ô theo trạng thái (US22)
const CELL = {
  "On-Time": "bg-emerald-100 text-emerald-800",
  Late: "bg-amber-100 text-amber-800",
  "Early-Departure": "bg-sky-100 text-sky-800",
  Absent: "bg-rose-100 text-rose-700",
  "Missing-Checkout": "bg-violet-100 text-violet-800",
  "On-Leave": "bg-purple-100 text-purple-800",
  "In-Progress": "bg-[#EEF2FB] text-[#314FA4]",
  Upcoming: "bg-slate-100 text-slate-600",
};
const DOT = {
  "On-Time": "bg-emerald-400",
  Late: "bg-amber-400",
  "Early-Departure": "bg-sky-400",
  Absent: "bg-rose-400",
  "Missing-Checkout": "bg-violet-400",
  "On-Leave": "bg-purple-400",
  "In-Progress": "bg-[#3F62C4]",
  Upcoming: "bg-slate-400",
};

const STATUS_NAMES = {
  "On-Time": "Đúng giờ",
  Late: "Đi trễ",
  "Early-Departure": "Về sớm",
  Absent: "Vắng mặt",
  "Missing-Checkout": "Thiếu giờ ra",
  "On-Leave": "Nghỉ phép",
  "In-Progress": "Đang diễn ra",
  Upcoming: "Chưa diễn ra",
};

const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function listDays(from, to) {
  if (!from || !to) return [];
  const out = [];
  const end = new Date(`${to}T00:00:00`);
  for (let d = new Date(`${from}T00:00:00`); d <= end && out.length <= MAX_DAYS; d.setDate(d.getDate() + 1)) {
    out.push(toISO(d));
  }
  return out;
}

export default function AttendanceGrid({ from, to, employees, rows, status = "all", onSelect }) {
  const days = useMemo(() => listDays(from, to), [from, to]);

  const byKey = useMemo(() => {
    const m = new Map();
    rows.forEach((r) => m.set(`${r.employeeId}_${r.iso}`, r));
    return m;
  }, [rows]);

  // Tổng mỗi nhân viên: số ca và giờ làm thực tế
  const totals = useMemo(() => {
    const t = {};
    rows.forEach((r) => {
      const cur = t[r.employeeId] ?? { shifts: 0, min: 0 };
      cur.shifts += 1;
      cur.min += r.actualMin ?? 0;
      t[r.employeeId] = cur;
    });
    return t;
  }, [rows]);

  const summaryColumns = useMemo(
    () => [
      {
        key: "shifts",
        label: "Số ca",
        width: COL_SHIFTS,
        render: (e) => totals[e.id]?.shifts ?? 0,
        cellClassName: "text-[#2e384a]",
      },
      {
        key: "hours",
        label: "Giờ làm",
        width: COL_HOURS,
        render: (e) => (Math.round((totals[e.id]?.min ?? 0) / 6) / 10).toLocaleString("vi-VN"),
        cellClassName: "font-semibold text-[#141f33]",
      },
    ],
    [totals]
  );

  const legend = useMemo(
    () => (
      <>
        {Object.keys(CELL).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={`h-2.5 w-2.5 rounded-sm ${DOT[s]}`} />
            {STATUS_NAMES[s] || s}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-slate-200" />
          Không có ca
        </span>
        <span className="ml-auto text-slate-400">✎ đã chỉnh sửa</span>
      </>
    ),
    []
  );

  if (days.length > MAX_DAYS) {
    return (
      <p className="px-4 py-10 text-center text-sm text-slate-400">
        Khoảng ngày dài hơn {MAX_DAYS} ngày, dạng lưới chỉ hỗ trợ tối đa {MAX_DAYS} ngày. Vui lòng chọn khoảng ngắn hơn hoặc
        chuyển sang dạng Danh sách.
      </p>
    );
  }

  return (
    <WeekGrid
      days={days}
      employees={employees}
      employeeWidth={COL_NAME}
      dayMinWidth={COL_DAY_MIN}
      maxHeight="min(60vh, 520px)"
      legend={legend}
      summaryColumns={summaryColumns}
      renderCell={(e, d) => {
        const r = byKey.get(`${e.id}_${d.iso}`);
        if (!r) return null;
        return <AttendanceCellCard r={r} dim={status !== "all" && r.status !== status} onSelect={onSelect} />;
      }}
    />
  );
}
