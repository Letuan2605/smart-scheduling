// Ô chọn tuần, cùng kiểu với ô chọn kỳ của trang Tổng hợp chấm công: [Tuần này | lịch + khoảng ngày].
// weekStart là ngày Thứ Hai dạng "YYYY-MM-DD". Không cho chọn tuần đã qua vì không còn xếp lịch được.

const pad = (n) => String(n).padStart(2, "0");
export const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (iso) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fmt = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;

export function mondayOf(date = new Date()) {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  return addDays(d, -((d.getDay() + 6) % 7));
}

const MAX_WEEKS_AHEAD = 12;
const arrow = "grid h-full w-9 place-items-center text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent";

export default function WeekPicker({ weekStart, onChange }) {
  const start = parse(weekStart);
  const offset = Math.round((start - mondayOf()) / (7 * 24 * 3600 * 1000)); // 0 = tuần này
  const label =
    offset === 0
      ? "Tuần này"
      : offset === 1
      ? "Tuần sau"
      : offset === -1
      ? "Tuần trước"
      : offset > 1
      ? `Sau ${offset} tuần`
      : `Trước ${Math.abs(offset)} tuần`;
  const go = (n) => onChange(toISO(addDays(start, n * 7)));

  return (
    <div className="inline-flex h-11 items-center rounded-lg border border-slate-300 bg-white shadow-sm">
      <button type="button" aria-label="Tuần trước" disabled={offset <= 0} onClick={() => go(-1)} className={`${arrow} rounded-l-lg`}>‹</button>
      <span className="h-6 w-px bg-slate-300" />
      <span className="px-3 text-[15px] font-medium text-slate-900">{label}</span>
      <span className="h-6 w-px bg-slate-300" />
      <div className="flex items-center gap-2 px-3 text-[15px] text-slate-900">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4 shrink-0 text-slate-600" aria-hidden="true">
          <rect x="3" y="4" width="18" height="18" rx="2" />
          <path d="M16 2v4M8 2v4M3 10h18" />
        </svg>
        <span className="whitespace-nowrap tabular-nums">{fmt(start)} – {fmt(addDays(start, 6))}/{addDays(start, 6).getFullYear()}</span>
      </div>
      <span className="h-6 w-px bg-slate-300" />
      <button type="button" aria-label="Tuần sau" disabled={offset >= MAX_WEEKS_AHEAD} onClick={() => go(1)} className={`${arrow} rounded-r-lg`}>›</button>
    </div>
  );
}