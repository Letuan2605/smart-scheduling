import { Link } from "react-router-dom";
import { CalendarCheck, Clock, Sparkles, Timer, UserX } from "lucide-react";
import Card from "../../../components/Card";
import { ROUTES } from "../../../services/assistantService";

// Các thẻ số liệu quanh khung chat (lấy ý tưởng từ Dashboard: lấp đầy ca, đi trễ, vắng, cần xử lý...).

const ICONS = { fill: CalendarCheck, late: Clock, absent: UserX, hours: Timer };
const TONES = { fill: "#10b981", late: "#f59e0b", absent: "#f43f5e", hours: "#3b82f6" };
const PLACEHOLDER = [
  { key: "fill", label: "Lấp đầy ca" },
  { key: "late", label: "Đi trễ" },
  { key: "absent", label: "Vắng" },
  { key: "hours", label: "Giờ thực tế" },
].map((s) => ({ ...s, value: "—", delta: "" }));

// Dải 4 số liệu trên cùng (cùng kiểu trang Giờ làm). Bấm vào ô = hỏi AI về chủ đề đó.
export function StatCards({ stats, onAsk }) {
  return (
    <div className="grid shrink-0 border-b border-slate-200 sm:grid-cols-2 xl:grid-cols-4 xl:divide-x xl:divide-slate-200">
      {(stats ?? PLACEHOLDER).map((s) => {
        const Icon = ICONS[s.key];
        const tone = s.good === true ? "text-emerald-600" : s.good === false ? "text-rose-600" : "text-slate-600";
        return (
          <button key={s.key} type="button" onClick={() => s.ask && onAsk(s.ask)} className="flex items-center gap-3 px-5 py-5 text-left transition-colors hover:bg-slate-50">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white shadow-sm">
              <Icon size={18} strokeWidth={1.8} style={{ color: TONES[s.key] }} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-medium text-slate-700">{s.label}</span>
              <span className="flex flex-wrap items-baseline gap-x-2">
                <b className="text-[24px] font-semibold leading-tight tabular-nums text-slate-900">{s.value}</b>
                <span className={`text-[13px] ${tone}`}>{s.delta}</span>
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

const linkClass = "text-[12px] font-medium text-slate-500 hover:text-slate-900";

// Ca làm hôm nay (tương tự khung Calendar trong ảnh mẫu)
export function TodayCard({ shifts }) {
  const date = new Date().toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit" });
  const label = date.charAt(0).toUpperCase() + date.slice(1);
  return (
    <Card className="shrink-0" title="Ca hôm nay" subtitle={label} action={<Link to={ROUTES.schedule} className={linkClass}>Xem lịch</Link>}>
      <ul className="space-y-2">
        {(shifts ?? []).map((sh) => {
          const full = sh.filled >= sh.need;
          return (
            <li key={sh.name} className="flex items-center justify-between gap-2 text-[13px]">
              <span>
                <span className="block font-medium text-slate-800">{sh.name}</span>
                <span className="block text-[12px] text-slate-400">{sh.time}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[12px] font-medium text-slate-800" style={{ backgroundColor: full ? "#10b9811f" : "#f59e0b1f" }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: full ? "#10b981" : "#f59e0b" }} />
                {sh.filled}/{sh.need} người
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

// Việc đang chờ Manager xử lý (khung "Cần xử lý" của Dashboard)
export function PendingCard({ items }) {
  return (
    <Card className="shrink-0" title="Cần xử lý">
      <ul className="space-y-1.5">
        {(items ?? []).map((it) => (
          <li key={it.label}>
            <Link to={it.to} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-[13px] text-slate-700 hover:bg-slate-100">
              {it.label}
              <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${it.count > 0 ? "bg-amber-100 text-amber-800" : "bg-slate-200 text-slate-500"}`}>{it.count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// Thẻ "Gợi ý của AI" (nền gradient như ảnh mẫu). Bấm nút chỉ là đặt câu hỏi, AI không tự làm gì.
export function TipCard({ tip, onAsk }) {
  if (!tip) return null;
  return (
    <section className="shrink-0 rounded-2xl border border-slate-200 bg-gradient-to-br from-sky-100 via-white to-rose-100 p-4 shadow-sm">
      <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900"><Sparkles size={16} /> Gợi ý của AI</h3>
      <p className="mt-1.5 text-[13px] text-slate-600">{tip}</p>
      <button type="button" onClick={() => onAsk("Ca nào đang thiếu người?")} className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-[13px] font-medium text-white hover:bg-slate-700">
        Xem gợi ý
      </button>
    </section>
  );
}