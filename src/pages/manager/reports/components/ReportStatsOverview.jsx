import { AlertTriangle, CalendarCheck, Clock, UserX, Wallet } from "lucide-react";
import { StatStrip } from "../../../../components/PageKit";
import { fmtNum, fmtMoney } from "../reportData";

export default function ReportStatsOverview({ overview }) {
  if (!overview || overview.empty) return null;
  const c = overview.cards;

  const items = [
    {
      key: "actual",
      icon: <Clock size={18} strokeWidth={1.8} />,
      label: "Giờ làm thực tế",
      value: `${fmtNum(c.actualHours)}h`,
      note: `Theo lịch ${fmtNum(c.scheduledHours)}h`,
    },
    {
      key: "payroll",
      icon: <Wallet size={18} strokeWidth={1.8} />,
      label: "Tổng chi phí lương",
      value: fmtMoney(c.payrollCost),
      note: `${fmtNum(c.totalShifts)} ca`,
    },
    {
      key: "shifts",
      icon: <CalendarCheck size={18} strokeWidth={1.8} />,
      label: "Số ca đã làm",
      value: fmtNum(c.totalShifts),
      note: "ca",
    },
    {
      key: "late",
      icon: <AlertTriangle size={18} strokeWidth={1.8} />,
      label: "Tỷ lệ đi trễ",
      value: `${fmtNum(c.lateRate)}%`,
      note: `${c.lateCount}/${c.totalShifts} ca`,
    },
    {
      key: "absent",
      icon: <UserX size={18} strokeWidth={1.8} />,
      label: "Tỷ lệ vắng",
      value: `${fmtNum(c.absentRate)}%`,
      note: `${c.absentCount}/${c.totalShifts} ca`,
    },
  ];

  return <StatStrip items={items} />;
}
