/**
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Component: Hàng điều khiển lịch (CalendarToolbar)
 * Bố cục: Nút Hôm nay, Khoảng ngày, Nút chuyển tuần, Nhóm Ngày/Tuần/Tháng, Nút hành động
 * Quy chuẩn: Chữ 15px, Chiều cao 40px (h-10), khoảng cách rộng rãi, hover rõ ràng.
 */

import { Calendar, ChevronLeft, ChevronRight, ArrowLeftRight, CalendarClock } from "lucide-react";

export default function CalendarToolbar({
  periodLabel,
  onPrev,
  onNext,
  onToday,
  viewMode = "week",
  onViewChange,
  onOpenExchange,
  onOpenAvailability,
  isMobile = false,
  className = "",
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 ${className}`}>
      {/* CỤM ĐIỀU KHIỂN THỜI GIAN BÊN TRÁI */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Nút Hôm nay */}
        <button
          type="button"
          onClick={onToday}
          className="inline-flex h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-[15px] font-medium text-[#0F172A] shadow-2xs transition-all hover:bg-slate-50 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
        >
          Hôm nay
        </button>

        {/* Khối hiển thị khoảng ngày kèm nút Chuyển tuần (‹ ›) */}
        <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="flex items-center gap-2 px-3.5 text-slate-800">
            <Calendar className="h-4 w-4 shrink-0 text-slate-500" />
            <span className="text-[15px] font-medium tabular-nums text-slate-900">
              {periodLabel || "Tuần hiện tại"}
            </span>
          </div>

          <span className="h-5 w-px bg-slate-200" />

          {/* Nút lùi kỳ (‹) */}
          <button
            type="button"
            onClick={onPrev}
            title="Kỳ trước"
            aria-label="Kỳ trước"
            className="flex h-full w-9 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>

          <span className="h-5 w-px bg-slate-200" />

          {/* Nút tiến kỳ (›) */}
          <button
            type="button"
            onClick={onNext}
            title="Kỳ sau"
            aria-label="Kỳ sau"
            className="flex h-full w-9 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 active:bg-slate-100 cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Nhóm nút Ngày / Tuần / Tháng (Chỉ hiển thị trên máy tính, điện thoại dùng danh sách theo ngày) */}
        {!isMobile && onViewChange && (
          <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-slate-100/80 p-1 text-[15px] font-medium">
            <button
              type="button"
              onClick={() => onViewChange("day")}
              className={`h-full rounded-lg px-3.5 transition-all cursor-pointer ${
                viewMode === "day"
                  ? "bg-[#CBE3F0] font-semibold text-[#0F172A] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Ngày
            </button>
            <button
              type="button"
              onClick={() => onViewChange("week")}
              className={`h-full rounded-lg px-3.5 transition-all cursor-pointer ${
                viewMode === "week"
                  ? "bg-[#CBE3F0] font-semibold text-[#0F172A] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tuần
            </button>
            <button
              type="button"
              onClick={() => onViewChange("month")}
              className={`h-full rounded-lg px-3.5 transition-all cursor-pointer ${
                viewMode === "month"
                  ? "bg-[#CBE3F0] font-semibold text-[#0F172A] shadow-2xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tháng
            </button>
          </div>
        )}
      </div>

      {/* CỤM NÚT HÀNH ĐỘNG BÊN PHẢI */}
      <div className="flex flex-wrap items-center gap-2.5">
        {onOpenExchange && (
          <button
            type="button"
            onClick={onOpenExchange}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-[15px] font-medium text-[#0F172A] shadow-2xs transition-all hover:bg-slate-50 hover:border-slate-300 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
            <span>Yêu cầu đổi ca</span>
          </button>
        )}

        {onOpenAvailability && (
          <button
            type="button"
            onClick={onOpenAvailability}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#0F172A] px-4 text-[15px] font-medium text-white shadow-2xs transition-all hover:bg-[#1E293B] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
          >
            <CalendarClock className="h-4 w-4" />
            <span>Đăng ký rảnh/bận</span>
          </button>
        )}
      </div>
    </div>
  );
}
