// US09 - Cụm nút hành động và chọn tuần trên đầu khung trang
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Calendar, Sparkles, CalendarDays } from "lucide-react";
import Button from "../../../../components/Button";

export default function AvailabilityHeaderActions({
  weekMonday,
  weekLabel,
  onPrevWeek,
  onNextWeek,
}) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Bộ chọn tuần chuẩn */}
      <div className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white shadow-sm">
        <span className="flex items-center gap-2 pl-3 pr-2 text-[13.5px] font-medium text-slate-800">
          <Calendar size={15} className="text-slate-500" />
          <span className="tabular-nums">{weekLabel || weekMonday}</span>
        </span>
        <span className="h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={onPrevWeek}
          className="flex h-full w-8 items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          title="Tuần trước"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="h-5 w-px bg-slate-200" />
        <button
          type="button"
          onClick={onNextWeek}
          className="flex h-full w-8 items-center justify-center rounded-r-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800"
          title="Tuần sau"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <Button
        type="button"
        variant="outline"
        size="md"
        icon={<CalendarDays size={16} />}
        onClick={() => navigate(`/manager/schedule/created?week=${weekMonday}`)}
      >
        Xem lịch
      </Button>

      <Button
        type="button"
        size="md"
        icon={<Sparkles size={16} />}
        onClick={() => navigate(`/manager/schedule?week=${weekMonday}`)}
      >
        Tạo lịch tự động
      </Button>
    </div>
  );
}
