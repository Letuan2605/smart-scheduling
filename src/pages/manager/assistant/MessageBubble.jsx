import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowRight, CheckCircle2, Database, Lightbulb, RotateCw, Sparkles } from "lucide-react";

// Các kiểu hiển thị 1 tin nhắn: người dùng, trợ lý, lỗi, đang trả lời.
// Câu trả lời của AI là danh sách "khối" (blocks), mỗi khối có type:
//   text     { text }
//   list     { items: [string] }
//   table    { columns: [string], rows: [[...]] }
//   stats    { items: [{ label, value, note?, tone?: "good" | "bad" }] }        các ô số liệu
//   bars     { title?, max?, items: [{ label, value, display?, color? }] }      biểu đồ thanh ngang
//   insight  { tone?: "info" | "warn" | "good", title?, text }                  nhận xét / cảnh báo / gợi ý của AI
//   actions  { items: [{ label, to }] }                                         nút mở màn hình liên quan
//   source   { text }                                                           nguồn dữ liệu AI đã dùng

const ERROR_NOTE = {
  timeout: "Trợ lý phản hồi quá chậm.",
  rate_limit: "Đã vượt hạn mức sử dụng AI.",
};
const STEPS = ["Đang đọc dữ liệu hệ thống…", "Đang phân tích…", "Đang soạn câu trả lời…"];

const INSIGHT = {
  info: { box: "border-sky-200 bg-sky-50 text-sky-900", Icon: Lightbulb },
  warn: { box: "border-amber-200 bg-amber-50 text-amber-900", Icon: AlertTriangle },
  good: { box: "border-emerald-200 bg-emerald-50 text-emerald-900", Icon: CheckCircle2 },
};
const NOTE_TONE = { good: "text-emerald-600", bad: "text-rose-600" };
const actionClass = "inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[13px] font-medium text-slate-900 hover:bg-slate-100";

export function Avatar({ tone = "dark" }) {
  return (
    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-white ${tone === "error" ? "bg-rose-500" : "bg-slate-900"}`}>
      <Sparkles size={16} />
    </span>
  );
}

function Block({ block }) {
  switch (block.type) {
    case "text":
      return <p>{block.text}</p>;

    case "list":
      return (
        <ul className="list-disc space-y-1 pl-5">
          {block.items.map((item) => <li key={item}>{item}</li>)}
        </ul>
      );

    case "table":
      return (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-[13px]">
            <thead className="bg-slate-100 text-left text-slate-600">
              <tr>{block.columns.map((c) => <th key={c} className="px-3 py-2 font-semibold">{c}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i} className="border-t border-slate-100">
                  {row.map((cell, j) => <td key={j} className="whitespace-nowrap px-3 py-2">{cell}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case "stats":
      return (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {block.items.map((i) => (
            <div key={i.label} className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
              <p className="text-[12px] text-slate-500">{i.label}</p>
              <p className="text-[20px] font-semibold leading-tight tabular-nums text-slate-900">{i.value}</p>
              {i.note && <p className={`text-[12px] ${NOTE_TONE[i.tone] ?? "text-slate-500"}`}>{i.note}</p>}
            </div>
          ))}
        </div>
      );

    case "bars": {
      const max = block.max ?? Math.max(...block.items.map((i) => i.value), 1);
      return (
        <div className="space-y-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
          {block.title && <p className="text-[12px] font-medium text-slate-500">{block.title}</p>}
          {block.items.map((i) => (
            <div key={i.label}>
              <div className="mb-1 flex justify-between gap-3 text-[13px]">
                <span>{i.label}</span>
                <span className="tabular-nums text-slate-600">{i.display ?? i.value}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div className="h-2 rounded-full" style={{ width: `${Math.min(100, (i.value / max) * 100)}%`, backgroundColor: i.color ?? "#0f172a" }} />
              </div>
            </div>
          ))}
        </div>
      );
    }

    case "insight": {
      const { box, Icon } = INSIGHT[block.tone] ?? INSIGHT.info;
      return (
        <div className={`flex gap-2.5 rounded-xl border px-3.5 py-3 ${box}`}>
          <Icon size={16} className="mt-0.5 shrink-0" />
          <div>
            <p className="text-[13px] font-semibold">{block.title ?? "Nhận xét"}</p>
            <p className="text-[13px]">{block.text}</p>
          </div>
        </div>
      );
    }

    case "actions":
      return (
        <div className="flex flex-wrap gap-2">
          {block.items.map((a) => (
            <Link key={a.label} to={a.to} className={actionClass}>
              {a.label} <ArrowRight size={14} />
            </Link>
          ))}
        </div>
      );

    case "link": // kiểu cũ (1 nút), giữ lại để lịch sử đã lưu vẫn hiển thị đúng
      return (
        <Link to={block.to} className={`${actionClass} w-fit`}>
          {block.label} <ArrowRight size={14} />
        </Link>
      );

    case "source":
      return (
        <p className="flex items-center gap-1.5 text-[12px] text-slate-400">
          <Database size={12} /> {block.text}
        </p>
      );

    default:
      return null;
  }
}

// Dòng trạng thái đổi theo từng bước để người dùng thấy AI đang làm việc
export function Typing() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 1200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-start gap-3">
      <Avatar />
      <div className="flex items-center gap-2 px-1 pt-1.5 text-[14px] text-slate-500">
        <span className="flex gap-1" aria-hidden="true">
          {[0, 150, 300].map((d) => (
            <span key={d} className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" style={{ animationDelay: `${d}ms` }} />
          ))}
        </span>
        {STEPS[step]}
      </div>
    </div>
  );
}

export default function MessageBubble({ message, onRetry, onAsk }) {
  if (message.role === "user")
    return (
      <div className="flex justify-end">
        <p className="max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-tr-md bg-slate-200 px-4 py-2.5 text-[14px] text-slate-800">{message.text}</p>
      </div>
    );

  if (message.role === "error")
    return (
      <div className="flex gap-3">
        <Avatar tone="error" />
        <div role="alert" className="max-w-[85%] space-y-2 rounded-2xl rounded-tl-sm border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-900">
          <p className="font-medium">Trợ lý AI tạm thời không khả dụng, vui lòng thử lại sau.</p>
          <p className="text-[13px] text-rose-800">
            {ERROR_NOTE[message.code]} Các chức năng khác như xếp lịch, chấm công vẫn hoạt động bình thường.
          </p>
          <button type="button" onClick={() => onRetry(message)} className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-[13px] font-medium text-rose-900 hover:bg-rose-100">
            <RotateCw size={14} /> Thử lại
          </button>
        </div>
      </div>
    );

  return (
    <div className="flex gap-3">
      <Avatar />
      <div className="min-w-0 max-w-[88%] flex-1 space-y-3 pt-1 text-[14px] text-slate-800">
        {message.blocks.map((b, i) => <Block key={i} block={b} />)}
        {message.suggestions && (
          <div className="flex flex-wrap gap-2">
            {message.suggestions.map((s) => (
              <button key={s} type="button" onClick={() => onAsk(s)} className="rounded-full border border-slate-200 bg-white px-3 py-1 text-[13px] text-slate-700 hover:bg-slate-100">
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}