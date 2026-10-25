/**
 * Tầng: Thành phần giao diện (Component / Schedule Preparation Bar)
 * Chức năng: Hiển thị tình trạng chuẩn bị xếp lịch (US11) và liên kết sang Khả năng làm việc (US09)
 */
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Users } from "lucide-react";
import { getWeeklyStaffAvailability } from "../../../../services/availabilityService";

export default function SchedulePreparationBar({ weekMonday, fallbackCount = 5 }) {
  const prep = useMemo(() => getWeeklyStaffAvailability(weekMonday), [weekMonday]);
  const total = prep.summary?.totalEmployees || fallbackCount;
  const registered = prep.summary?.registeredCount || 0;
  const unregistered = prep.summary?.unregisteredCount || 0;

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm">
      <div className="flex items-center gap-3">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#3F62C4] text-white">
          <Users size={16} />
        </span>
        <div>
          <span className="font-semibold text-slate-800">Tình trạng chuẩn bị:</span>{" "}
          <span className="text-slate-600">
            {total} nhân viên đang làm việc • {registered}/{total} đã gửi lịch rảnh
            {unregistered > 0 && (
              <span className="ml-1 font-medium text-amber-700">
                ({unregistered} chưa đăng ký)
              </span>
            )}
          </span>
        </div>
      </div>
      <Link
        to={weekMonday ? `/manager/availability?week=${weekMonday}` : "/manager/availability"}
        className="inline-flex items-center gap-1.5 font-semibold text-[#3F62C4] hover:text-[#3452A8] hover:underline"
      >
        <span>Xem khả năng làm việc</span>
        <span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
