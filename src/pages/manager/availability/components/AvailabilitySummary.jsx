// US09 - Khung tổng quan khả năng làm việc cuối bảng (Dải thống kê chuẩn theo UI_RULES)
import { Users, CheckCircle2, AlertCircle, Sun, Moon } from "lucide-react";
import { StatStrip } from "../../../../components/PageKit";

export default function AvailabilitySummary({ summary }) {
  if (!summary) return null;

  const {
    totalEmployees = 0,
    registeredCount = 0,
    unregisteredCount = 0,
    totalAvailable = 0,
    totalBusy = 0,
  } = summary;

  const items = [
    {
      key: "total",
      icon: <Users size={18} strokeWidth={1.8} />,
      label: "Tổng nhân viên",
      value: totalEmployees,
      note: "nhân viên",
      color: "#3F62C4",
    },
    {
      key: "registered",
      icon: <CheckCircle2 size={18} strokeWidth={1.8} />,
      label: "Đã đăng ký",
      value: registeredCount,
      note: "nhân viên",
      color: "#10b981",
      dot: "#10b981",
    },
    {
      key: "unregistered",
      icon: <AlertCircle size={18} strokeWidth={1.8} />,
      label: "Chưa đăng ký",
      value: unregisteredCount,
      note: "nhân viên",
      color: "#94a3b8",
      dot: "#94a3b8",
    },
    {
      key: "available",
      icon: <Sun size={18} strokeWidth={1.8} />,
      label: "Tổng ca Rảnh",
      value: totalAvailable,
      note: "ca",
      color: "#10b981",
      dot: "#10b981",
    },
    {
      key: "busy",
      icon: <Moon size={18} strokeWidth={1.8} />,
      label: "Tổng ca Bận",
      value: totalBusy,
      note: "ca",
      color: "#f43f5e",
      dot: "#f43f5e",
    },
  ];

  return (
    <div className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="border-b border-slate-200 bg-slate-50/70 px-5 py-2.5">
        <h3 className="text-[13px] font-semibold text-slate-700">
          Tổng quan khả năng làm việc
        </h3>
      </div>
      <StatStrip items={items} />
    </div>
  );
}
