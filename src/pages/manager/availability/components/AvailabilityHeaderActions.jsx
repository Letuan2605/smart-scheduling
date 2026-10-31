// US09 - Cụm nút hành động trên PageHeader
import { useNavigate } from "react-router-dom";
import { Sparkles, CalendarDays } from "lucide-react";
import Button from "../../../../components/Button";

export default function AvailabilityHeaderActions({ weekMonday }) {
  const navigate = useNavigate();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        icon={<CalendarDays size={15} />}
        onClick={() => navigate(`/manager/schedule/created?week=${weekMonday}`)}
      >
        Xem lịch
      </Button>

      <Button
        type="button"
        variant="primary"
        size="sm"
        icon={<Sparkles size={15} />}
        onClick={() => navigate(`/manager/schedule?week=${weekMonday}`)}
      >
        Tạo lịch tự động
      </Button>
    </div>
  );
}
