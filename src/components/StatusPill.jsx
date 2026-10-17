// Huy hiệu trạng thái: nền màu nhạt + chấm màu (giống trang Quản lý nhân viên).
// hex: mã màu, ví dụ "#10b981". className: thêm lớp tùy ý, ví dụ "w-40 justify-center" để các huy hiệu rộng bằng nhau.
export default function StatusPill({ hex, className = "", children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-medium text-slate-800 ${className}`}
      style={{ backgroundColor: `${hex}1f` }}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: hex }} />
      {children}
    </span>
  );
}
