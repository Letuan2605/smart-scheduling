// Tiện ích nhỏ cho màn Bảng lương (tiền VND dùng formatMoney trong utils/format.js).
export const pad = (n) => String(n).padStart(2, "0");

export const fmtHours = (h) => (h || 0).toLocaleString("vi-VN", { maximumFractionDigits: 1 });
export const initialsOf = (name = "") => name.trim().split(/\s+/).slice(-2).map((w) => w[0]).join("").toUpperCase();

export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
// "2026-10" -> { from: "2026-10-01", to: "2026-10-31", label: "Tháng 10/2026" }
export function monthRange(ym) {
  const [y, m] = ym.split("-").map(Number);
  const last = new Date(y, m, 0).getDate();
  return { from: `${y}-${pad(m)}-01`, to: `${y}-${pad(m)}-${pad(last)}`, label: `Tháng ${pad(m)}/${y}` };
}

export const PAY_COLORS = { base: "#3b5bfd", surcharge: "#f59e0b", bonus: "#14b8a6" };