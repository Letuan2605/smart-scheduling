// Hằng số + hàm định dạng dùng riêng cho Dashboard

// Hằng số dùng riêng cho Dashboard

export const SHIFT_OPTIONS = ["Sáng", "Chiều", "Tối"];
export const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "CN"];

// Màu theo ca
export const SHIFT_STYLE = {
  "Sáng": { bg: "#E3F5FD", fg: "#0A6F9C", dot: "#19B0DC" },
  "Chiều": { bg: "#E6EDFF", fg: "#1546C9", dot: "#1550E8" },
  "Tối": { bg: "#ECE8FD", fg: "#4B33B8", dot: "#6D4FE0" },
};

// Màu cố định theo trạng thái chấm công
export const STATUS = {
  "On-Time": { label: "Đúng giờ", color: "#12B27A" },
  "Late": { label: "Đi trễ", color: "#F5A524" },
  "Early-Departure": { label: "Về sớm", color: "#8B5CF6" },
  "Absent": { label: "Vắng mặt", color: "#E5484D" },
  "Missing-Checkout": { label: "Thiếu check-out", color: "#94A3B8" },
};

// Bảng màu chung
export const C = {
  ink: "#0E1A3A",
  muted: "#62718F",
  line: "#E3EAF5",
  blue: "#1550E8",
  blueSoft: "#BCD3FF",
};

// Style dùng chung cho biểu đồ recharts
export const AXIS_TICK = { fill: C.muted, fontSize: 12 };
export const TOOLTIP_STYLE = {
  borderRadius: 12,
  border: `1px solid ${C.line}`,
  boxShadow: "0 8px 24px rgba(14,26,58,0.10)",
  fontSize: 12.5,
};

// Hàm định dạng dùng chung

export const pad = (n) => String(n).padStart(2, "0");

export const fmtDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

export const fmtNum = (n) => Number(n).toLocaleString("vi-VN");

export const fmtMoney = (n) => `${fmtNum(n)} ₫`;

export const initialsOf = (name = "") => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  if (p.length === 0) return "?";
  return (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase();
};