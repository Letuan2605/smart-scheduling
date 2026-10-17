import { CalendarCheck, Clock, Timer, UserX } from "lucide-react";

// Dải 4 số liệu trên cùng, cùng kiểu StatCell của trang Giờ làm.
// Bấm vào một ô = hỏi AI về chủ đề đó.

const ICONS = { fill: CalendarCheck, late: Clock, absent: UserX, hours: Timer };
const PLACEHOLDER = [
  { key: "fill", label: "Lấp đầy ca" },
  { key: "late", label: "Đi trễ" },
  { key: "absent", label: "Vắng" },
  { key: "hours", label: "Giờ thực tế" },
].map((s) => ({ ...s, value: "—", delta: "" }));

export default function StatStrip({ stats, onAsk }) {
  return (
    <div className="grid shrink-0 border-b border-slate-200 sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-slate-200">
      {(stats ?? PLACEHOLDER).map((s) => {
        const Icon = ICONS[s.key];
        const tone = s.good === true ? "text-emerald-600" : s.good === false ? "text-rose-600" : "text-slate-500";
        return (
          <button key={s.key} type="button" onClick={() => s.ask && onAsk(s.ask)} className="flex items-center gap-3 px-5 py-5 text-left transition-colors hover:bg-slate-50">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm">
              <Icon size={18} strokeWidth={1.8} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-slate-700">{s.label}</span>
              <span className="flex flex-wrap items-baseline gap-x-2">
                <b className="text-[24px] font-semibold leading-tight tabular-nums text-slate-900">{s.value}</b>
                <span className={`text-[12px] ${tone}`}>{s.delta}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}