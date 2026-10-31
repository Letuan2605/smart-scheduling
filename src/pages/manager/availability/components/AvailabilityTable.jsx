// =============================================================================
// FILE NÀY LÀM GÌ: Bảng hiển thị ma trận khả năng làm việc theo tuần chuẩn 2026
// Tầng: Thành phần hiển thị (Component)
// Liên quan: US09 (Quản lý Khả năng làm việc của nhân viên)
// =============================================================================

import { useMemo } from "react";
import { Check, X, Clock } from "lucide-react";
import { Avatar } from "../../../../components/TableKit";
import { getNow } from "../../../../utils/dateUtils";
import { getSlotStatus, countAvailabilitySlots } from "../availabilityHelpers.js";

export default function AvailabilityTable({
  days = [],
  shifts = [],
  employees = [],
  onSelectEmployee,
}) {
  const todayIso = useMemo(() => {
    const now = getNow();
    const pad = (n) => String(n).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  }, []);

  if (employees.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center text-[14px] text-slate-500">
        Không tìm thấy nhân viên nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto overflow-y-auto max-h-[580px] rounded-2xl border border-slate-200/90 bg-white shadow-2xs">
      <table className="w-full table-fixed border-separate border-spacing-0 text-xs min-w-[960px]">
        <thead>
          {/* HÀNG TIÊU ĐỀ 1: Nhân viên · Các ngày trong tuần · Ca rảnh · Ca bận */}
          <tr>
            <th
              rowSpan={2}
              className="sticky left-0 top-0 z-30 border-b border-r border-slate-200 bg-slate-50/95 backdrop-blur-xs px-4 py-2.5 text-left text-[13px] font-semibold text-slate-700 min-w-[210px] w-[210px]"
            >
              Nhân viên
            </th>

            {days.map((d) => {
              const isToday = d.isToday ?? (d.dateIso === todayIso);
              const isSunday = d.dayIndex === 6;
              return (
                <th
                  key={d.dateIso || d.dayIndex}
                  className={`sticky top-0 z-20 border-b border-slate-200 px-2 pt-2.5 pb-1 text-center min-w-[104px] ${
                    isToday ? "bg-[#D9E8F5]" : isSunday ? "bg-rose-50/40 text-rose-700" : "bg-slate-50/95"
                  }`}
                >
                  <span className={`block text-[13px] font-semibold leading-tight ${isSunday ? "text-rose-600" : "text-slate-800"}`}>
                    {d.dayName}
                  </span>
                  <span className="block text-[11.5px] font-normal text-slate-500 tabular-nums">
                    {d.dateVn}
                  </span>
                </th>
              );
            })}

            <th
              rowSpan={2}
              className="sticky top-0 z-20 border-b border-l border-slate-200 bg-slate-50/95 backdrop-blur-xs px-2 py-2 text-center text-[13px] font-semibold text-emerald-800 w-20"
            >
              Ca rảnh
            </th>
            <th
              rowSpan={2}
              className="sticky top-0 z-20 border-b border-slate-200 bg-slate-50/95 backdrop-blur-xs px-2 py-2 text-center text-[13px] font-semibold text-rose-800 w-20"
            >
              Ca bận
            </th>
          </tr>

          {/* HÀNG TIÊU ĐỀ PHỤ 2: S C T MỘT LẦN dưới mỗi ngày */}
          <tr>
            {days.map((d) => {
              const isToday = d.isToday ?? (d.dateIso === todayIso);
              return (
                <th
                  key={`sub-${d.dateIso || d.dayIndex}`}
                  className={`sticky top-[47px] z-20 border-b border-slate-200 px-2 py-1 text-center ${
                    isToday ? "bg-[#D9E8F5]/90" : "bg-slate-50/95"
                  }`}
                >
                  <div className="flex items-center justify-center gap-1.5">
                    {shifts.map((s) => (
                      <span
                        key={s.name}
                        className="flex-1 text-center text-[11px] font-semibold text-slate-400"
                        title={`Ca ${s.name}`}
                      >
                        {s.name.charAt(0)}
                      </span>
                    ))}
                  </div>
                </th>
              );
            })}
          </tr>
        </thead>

        <tbody>
          {employees.map((emp) => {
            const isRegistered = Boolean(emp.registered);
            const { available: availableCount, busy: busyCount } = isRegistered
              ? countAvailabilitySlots(emp.slots)
              : { available: 0, busy: 0 };

            return (
              <tr key={emp.id} className="transition-colors hover:bg-slate-50/60">
                {/* Cột 1: Thông tin nhân viên (Avatar + Tên + Mã NV/Vị trí) */}
                <td className="sticky left-0 z-10 border-b border-r border-slate-100 bg-white px-3.5 py-2.5 text-left">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar name={emp.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectEmployee?.(emp)}
                        className="block text-left text-[13.5px] font-semibold text-slate-900 truncate hover:text-[#3F62C4] hover:underline cursor-pointer"
                        title={emp.name}
                      >
                        {emp.name}
                      </button>
                      <span className="block text-[11.5px] text-slate-500 font-normal truncate">
                        {emp.id} • {emp.roleTag || emp.role}
                      </span>
                    </div>
                  </div>
                </td>

                {/* TRƯỜNG HỢP 1: Nhân viên CHƯA đăng ký -> Một ô băng ngang 7 cột ngày */}
                {!isRegistered ? (
                  <td colSpan={days.length} className="border-b border-slate-100 px-3 py-2 bg-slate-50/40">
                    <div className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-200 bg-slate-100/70 text-[12.5px] font-medium text-slate-500">
                      <Clock className="h-4 w-4 text-slate-400 shrink-0" />
                      <span>Chưa gửi lịch tuần này</span>
                    </div>
                  </td>
                ) : (
                  /* TRƯỜNG HỢP 2: Nhân viên ĐÃ đăng ký -> 7 ô ngày chứa biểu tượng ✓ / ✕ */
                  days.map((d) => {
                    const isToday = d.isToday ?? (d.dateIso === todayIso);
                    const isSunday = d.dayIndex === 6;
                    return (
                      <td
                        key={d.dateIso || d.dayIndex}
                        className={`border-b border-slate-100 p-1.5 ${
                          isToday ? "bg-[#D9E8F5]/30" : isSunday ? "bg-rose-50/20" : ""
                        }`}
                      >
                        <div className="flex items-center justify-center gap-1.5">
                          {shifts.map((s) => {
                            const status = getSlotStatus(emp, d.dayIndex, s.name);
                            const isAvail = status === "available";
                            const ariaLabel = `${d.dayName} · Ca ${s.name} · ${isAvail ? "Rảnh" : "Bận"}`;

                            return (
                              <div
                                key={s.name}
                                title={ariaLabel}
                                aria-label={ariaLabel}
                                className={`flex h-7.5 w-7.5 sm:h-8 sm:w-8 items-center justify-center rounded-lg border text-[12px] font-bold transition-all shadow-2xs ${
                                  isAvail
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                                    : "border-rose-200 bg-rose-50 text-rose-600"
                                }`}
                              >
                                {isAvail ? (
                                  <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                                ) : (
                                  <X className="h-3.5 w-3.5 stroke-[2.5]" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </td>
                    );
                  })
                )}

                {/* Cột tổng hợp Ca rảnh */}
                <td
                  className={`border-b border-l border-slate-100 px-2 py-2 text-center text-[13px] tabular-nums ${
                    isRegistered
                      ? "font-semibold text-emerald-700 bg-emerald-50/20"
                      : "font-normal text-slate-400"
                  }`}
                >
                  {availableCount}
                </td>

                {/* Cột tổng hợp Ca bận */}
                <td
                  className={`border-b border-slate-100 px-2 py-2 text-center text-[13px] tabular-nums ${
                    isRegistered
                      ? "font-semibold text-rose-700 bg-rose-50/20"
                      : "font-normal text-slate-400"
                  }`}
                >
                  {busyCount}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
