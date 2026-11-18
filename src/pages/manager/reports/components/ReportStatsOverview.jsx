import { Activity, CalendarDays, CheckCircle2, Clock3, Gauge, TriangleAlert } from "lucide-react";
import StatCard from "./StatCard";

const number = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });
const asNumber = (value) => number.format(value);

export default function ReportStatsOverview({ summary, prev }) {
  const cards = [
    { key: "total", label: "Tổng lịch / task", icon: <CalendarDays size={17} />, value: summary.total, previous: prev.total, format: asNumber },
    { key: "done", label: "Tỷ lệ hoàn thành", icon: <CheckCircle2 size={17} />, value: summary.completionRate, previous: prev.completionRate, format: (value) => `${asNumber(value)}%` },
    {
      key: "late",
      label: "Quá hạn / đã hủy",
      icon: <TriangleAlert size={17} />,
      value: summary.overdue + summary.cancelled,
      previous: prev.overdue + prev.cancelled,
      format: asNumber,
      inverse: true,
    },
    { key: "hours", label: "Giờ làm thực tế", icon: <Clock3 size={17} />, value: summary.actualHours, previous: prev.actualHours, format: (value) => `${asNumber(value)} giờ` },
    { key: "usage", label: "Sử dụng nguồn lực", icon: <Activity size={17} />, value: summary.resourceUsage, previous: prev.resourceUsage, format: (value) => `${asNumber(value)}%` },
    { key: "score", label: "Điểm hiệu suất", icon: <Gauge size={17} />, value: summary.score, previous: prev.score, format: (value) => `${asNumber(value)}/100` },
  ];

  return (
    <section className="rp-kpis" aria-label="Chỉ số tổng quan">
      {cards.map((card) => <StatCard key={card.key} {...card} formatter={card.format} />)}
    </section>
  );
}
