/**
 * Tầng: Thành phần giao diện (Component / Summary Card)
 * Chức năng: Khung tổng quan số lượng nhân viên, trạng thái đăng ký, tổng ca Rảnh và Bận (US09)
 */
import { Users, CheckCircle2, AlertCircle, Sun, Moon } from "lucide-react";

export default function AvailabilitySummary({ summary }) {
  if (!summary) return null;

  const {
    totalEmployees = 0,
    registeredCount = 0,
    unregisteredCount = 0,
    totalAvailable = 0,
    totalBusy = 0,
  } = summary;

  const cards = [
    {
      label: "Tổng số nhân viên",
      value: totalEmployees,
      unit: "nhân viên",
      icon: <Users size={18} className="text-[#3F62C4]" />,
      bg: "bg-[#EEF2FB] border-[#DCE6F5]",
    },
    {
      label: "Đã đăng ký",
      value: registeredCount,
      unit: "nhân viên",
      icon: <CheckCircle2 size={18} className="text-emerald-600" />,
      bg: "bg-emerald-50 border-emerald-200 text-emerald-900",
      valueClass: "text-emerald-700",
    },
    {
      label: "Chưa đăng ký",
      value: unregisteredCount,
      unit: "nhân viên",
      icon: <AlertCircle size={18} className="text-amber-600" />,
      bg: "bg-amber-50 border-amber-200 text-amber-900",
      valueClass: "text-amber-700",
    },
    {
      label: "Tổng số ca Rảnh",
      value: totalAvailable,
      unit: "ca",
      icon: <Sun size={18} className="text-emerald-600" />,
      bg: "bg-emerald-50/70 border-emerald-200 text-emerald-900",
      valueClass: "text-emerald-700",
    },
    {
      label: "Tổng số ca Bận",
      value: totalBusy,
      unit: "ca",
      icon: <Moon size={18} className="text-rose-600" />,
      bg: "bg-rose-50 border-rose-200 text-rose-900",
      valueClass: "text-rose-700",
    },
  ];

  return (
    <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50/60 p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="text-[15px] font-bold text-slate-900">
          Tổng quan khả năng làm việc
        </h3>
        <span className="text-xs text-slate-500">
          (Dữ liệu tổng hợp từ lịch rảnh các nhân viên đã nộp)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((c, i) => (
          <div
            key={i}
            className={`flex flex-col justify-between rounded-xl border p-3.5 shadow-2xs ${c.bg}`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600">{c.label}</span>
              {c.icon}
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className={`text-2xl font-bold tracking-tight tabular-nums ${c.valueClass || "text-slate-900"}`}>
                {c.value}
              </span>
              <span className="text-xs text-slate-500">{c.unit}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
