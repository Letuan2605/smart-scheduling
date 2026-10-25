// US09 - Hằng số và hàm tiện ích dùng chung cho màn hình Khả năng làm việc
import { Users, CheckCircle2, AlertCircle, Sun, Moon } from "lucide-react";

export const ROLE_OPTIONS = [
  { value: "all", label: "Tất cả vai trò" },
  { value: "Shift_Leader", label: "Quản lý ca" },
  { value: "Barista", label: "Pha chế" },
  { value: "Cashier", label: "Thu ngân" },
  { value: "Waiter", label: "Phục vụ" },
];

export const STATUS_TABS = [
  ["all", "Tất cả"],
  ["registered", "Đã đăng ký"],
  ["unregistered", "Chưa đăng ký"],
];

export function buildAvailabilityStats(summary) {
  return [
    {
      key: "total",
      icon: <Users size={18} strokeWidth={1.8} />,
      label: "Tổng nhân viên",
      value: summary.totalEmployees,
      note: "nhân viên",
      color: "#3F62C4",
    },
    {
      key: "registered",
      icon: <CheckCircle2 size={18} strokeWidth={1.8} />,
      label: "Đã đăng ký",
      value: summary.registeredCount,
      note: "nhân viên",
      color: "#10b981",
      dot: "#10b981",
    },
    {
      key: "unregistered",
      icon: <AlertCircle size={18} strokeWidth={1.8} />,
      label: "Chưa đăng ký",
      value: summary.unregisteredCount,
      note: "nhân viên",
      color: "#94a3b8",
      dot: "#94a3b8",
    },
    {
      key: "available",
      icon: <Sun size={18} strokeWidth={1.8} />,
      label: "Tổng ca Rảnh",
      value: summary.totalAvailable,
      note: "ca",
      color: "#10b981",
      dot: "#10b981",
    },
    {
      key: "busy",
      icon: <Moon size={18} strokeWidth={1.8} />,
      label: "Tổng ca Bận",
      value: summary.totalBusy,
      note: "ca",
      color: "#f43f5e",
      dot: "#f43f5e",
    },
  ];
}
