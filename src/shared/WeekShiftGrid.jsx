/**
 * Tầng: Dùng chung (Shared - Single Source of Truth)
 * Component: Lưới lịch tuần theo Ca (WeekShiftGrid)
 * Nghiệp vụ: Hiển thị ma trận Ca làm việc x 7 ngày tuần cho Staff (US13)
 * Bố cục chuẩn theo yêu cầu:
 * - Hàng theo Ca (lấy từ danh mục ca US10 do Manager cấu hình)
 * - Cột theo Ngày (Thứ 2 đến Chủ nhật)
 * - Ô: Thẻ ca gọn (cao ~75-85px), giờ trên 1 dòng "06:00 - 12:00", Role_Tag không bị cắt
 * - Không có thanh cuộn lồng nhau (vừa màn hình máy tính)
 * - Cột Hôm nay: nền xanh nhạt chuẩn Manager (#EEF2FB), có nhãn nhỏ "Hôm nay"
 * - Bảng chú thích danh mục ca ở chân bảng
 */

import { Clock } from "lucide-react";
import { getShiftColors, TODAY_HIGHLIGHT, EMPTY_SHIFT_CELL } from "./shiftColors.js";
import STAFF_LAYOUT from "./layoutTokens.js";

export default function WeekShiftGrid({
  days = [],
  shifts = [],
  myShifts = [],
  approvedLeaves = [],
  onShiftClick,
  renderCell,
  renderDayAction,
  showLegend,
  className = "",
}) {
  // Danh mục ca hiển thị (nếu chưa truyền thì dùng mặc định 3 ca)
  const shiftList =
    Array.isArray(shifts) && shifts.length > 0
      ? shifts
      : [
          { id: "shift_1", name: "Sáng", start: "06:00", end: "12:00", startTime: "06:00", endTime: "12:00" },
          { id: "shift_2", name: "Chiều", start: "12:00", end: "17:00", startTime: "12:00", endTime: "17:00" },
          { id: "shift_3", name: "Tối", start: "17:00", end: "22:00", startTime: "17:00", endTime: "22:00" },
        ];

  const shouldShowLegend = showLegend !== undefined ? showLegend : !renderCell;

  return (
    <div className={`${STAFF_LAYOUT.grid.container} ${className}`}>
      <table className={STAFF_LAYOUT.grid.table}>
        {/* ========================================================= */}
        {/* HÀNG TIÊU ĐỀ: CỘT CA VÀ 7 NGÀY TRONG TUẦN                 */}
        {/* ========================================================= */}
        <thead>
          <tr className="border-b border-slate-200">
            {/* Cột tiêu đề Ca làm việc (độ rộng 150px, nhãn thường "Ca làm việc" 14px xám đậm) */}
            <th
              style={{ width: STAFF_LAYOUT.grid.cornerWidth }}
              className={STAFF_LAYOUT.grid.cornerTh}
            >
              {STAFF_LAYOUT.grid.cornerLabel}
            </th>

            {/* 7 Cột Ngày (Thứ 2 -> Chủ nhật) */}
            {days.map((day) => {
              const isToday = day.isToday || day.dateIso === day.todayIso;
              return (
                <th
                  key={day.id || day.dateIso || day.dayIndex}
                  className={`border-r border-slate-200 p-2 text-center last:border-r-0 transition-colors h-[76px] align-middle ${
                    isToday ? STAFF_LAYOUT.grid.todayBg : STAFF_LAYOUT.grid.defaultDayBg
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex-1 text-center">
                      <div className={`${STAFF_LAYOUT.grid.dayNameText} ${isToday ? "text-[#0F172A] font-medium" : "text-slate-600"}`}>
                        {day.dayName}
                      </div>
                      <div className={`${STAFF_LAYOUT.grid.dayDateText} ${isToday ? "text-[#0F172A] font-medium" : "text-slate-800"}`}>
                        {day.dateVn}
                      </div>
                    </div>
                    {renderDayAction && (
                      <div className="shrink-0">
                        {renderDayAction(day)}
                      </div>
                    )}
                  </div>
                  {isToday && !renderDayAction && (
                    <div className="mt-0.5">
                      <span className="inline-block rounded-full bg-[#0F172A] px-2 py-0.5 text-[10.5px] font-semibold text-white shadow-2xs">
                        Hôm nay
                      </span>
                    </div>
                  )}
                </th>
              );
            })}
          </tr>
        </thead>

        {/* ========================================================= */}
        {/* THÂN BẢNG: MỖI HÀNG LÀ MỘT CA THEO CẤU HÌNH CỦA MANAGER    */}
        {/* ========================================================= */}
        <tbody className="divide-y divide-slate-200">
          {shiftList.map((sDef) => {
            const shiftColors = getShiftColors(sDef);
            const shiftNameLower = (sDef.name || "").toLowerCase();

            return (
              <tr key={sDef.id || sDef.name} className="transition-colors hover:bg-slate-50/30">
                {/* CỘT TRÁI: TÊN CA VÀ GIỜ LÀM VIỆC (Ô NHÃN NỀN GẦN TRẮNG PHA MÀU CA ~40%) */}
                <td
                  className="border-r border-slate-200 p-3 align-middle select-none"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: shiftColors.border,
                    backgroundColor: shiftColors.rowHeaderBg || shiftColors.bg,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: shiftColors.dot }}
                    />
                    <span
                      className="text-[16px] font-medium leading-snug"
                      style={{ color: shiftColors.text }}
                    >
                      Ca {sDef.name}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 text-[14px] font-normal text-slate-600 tabular-nums">
                    <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span>
                      {sDef.start || sDef.startTime} – {sDef.end || sDef.endTime}
                    </span>
                  </div>
                </td>

                {/* 7 Ô NGÀY TRONG TUẦN */}
                {days.map((day) => {
                  const isToday = day.isToday;

                  // 1. Kiểm tra đơn nghỉ phép đã duyệt cho ngày này
                  const matchedLeave = (approvedLeaves || []).find((l) => {
                    const dateMatch = l.isoDate === day.dateIso || l.date === day.dateIso;
                    if (!dateMatch) return false;
                    if (!l.shiftId && !l.shiftName) return true;
                    return (
                      (l.shiftName && l.shiftName.toLowerCase().includes(shiftNameLower)) ||
                      (l.shiftId && l.shiftId.toLowerCase().includes(shiftNameLower))
                    );
                  });

                  // 2. Tìm ca làm việc của nhân viên
                  const matchedShift = (myShifts || []).find((s) => {
                    const dateMatch =
                      s.date === day.dateIso ||
                      s.dateIso === day.dateIso ||
                      s.dayId === day.id;
                    if (!dateMatch) return false;

                    const curName = (s.shiftName || s.name || "").toLowerCase();
                    const curCode = (s.shiftCode || "").toLowerCase();
                    const defCode = (sDef.code || sDef.id || "").toLowerCase();

                    return (
                      curName === shiftNameLower ||
                      curName.includes(shiftNameLower) ||
                      (defCode && curCode.includes(defCode)) ||
                      (s.id && (s.id.includes(sDef.id) || s.id.includes(shiftNameLower)))
                    );
                  });

                  return (
                    <td
                      key={day.id || day.dateIso || day.dayIndex}
                      className={`border-r border-slate-200 p-2 align-middle last:border-r-0 transition-colors ${
                        isToday ? "bg-[#F0F6FB]" : "bg-white"
                      }`}
                    >
                      {renderCell ? (
                        renderCell({ day, shift: sDef, shiftColors, isToday, shiftNameLower })
                      ) : matchedLeave ? (
                        /* THẺ NGHỈ PHÉP */
                        <div
                          className="flex min-h-[88px] h-[88px] w-full flex-col justify-between rounded-lg border border-purple-200 bg-purple-50/90 p-2 text-left shadow-2xs"
                          style={{ borderLeftWidth: "4px", borderLeftColor: "#8B5CF6" }}
                        >
                          <div className="flex items-center gap-1.5 text-[13.5px] font-medium text-purple-900">
                            <span>🏖️</span>
                            <span className="truncate">Nghỉ phép</span>
                          </div>
                          <div className="flex items-center justify-between text-[11.5px] font-normal text-purple-700">
                            <span className="truncate">{matchedLeave.leaveTypeName || "Nghỉ phép"}</span>
                            <span className="rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-medium text-purple-800 shrink-0">
                              Đã duyệt
                            </span>
                          </div>
                        </div>
                      ) : matchedShift ? (
                        /* THẺ CA LÀM VIỆC GỌN (CAO 88PX, CHỮ VỪA VẶN, ROLE_TAG KHÔNG BỊ CẮT) */
                        <button
                          type="button"
                          onClick={() => onShiftClick && onShiftClick(matchedShift)}
                          className="group flex min-h-[88px] h-[88px] w-full flex-col justify-between rounded-lg p-2 text-left border cursor-pointer transition-all duration-150 hover:shadow-md hover:border-slate-300 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F172A]"
                          style={{
                            borderLeftWidth: "4px",
                            borderLeftColor: shiftColors.border,
                            backgroundColor: shiftColors.bg,
                            borderColor: `${shiftColors.border}50`,
                          }}
                          title={`Bấm để xem chi tiết ca ${sDef.name} (${matchedShift.startTime} - ${matchedShift.endTime})`}
                        >
                          <div className="min-w-0">
                            <div className="flex items-center justify-between gap-1">
                              <span
                                className="text-[14px] font-medium leading-tight truncate"
                                style={{ color: shiftColors.text }}
                              >
                                Ca {sDef.name}
                              </span>
                              {matchedShift.status === "ongoing" && (
                                <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shrink-0 leading-none">
                                  Đang làm
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 flex items-center gap-1 text-[12.5px] font-normal text-slate-600 whitespace-nowrap tabular-nums">
                              <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              <span>
                                {matchedShift.startTime || sDef.start} – {matchedShift.endTime || sDef.end}
                              </span>
                            </div>
                          </div>

                          {matchedShift.roleTag && (
                            <div className="mt-1">
                              <span
                                className="inline-block rounded px-1.5 py-0.5 text-[11px] font-normal whitespace-nowrap leading-none"
                                style={{
                                  backgroundColor: shiftColors.badgeBg,
                                  color: shiftColors.badgeText,
                                }}
                              >
                                {matchedShift.roleTag}
                              </span>
                            </div>
                          )}
                        </button>
                      ) : (
                        /* Ô KHÔNG CÓ CA (NỀN #FAFBFC, VIỀN #E5ECF1, BỎ DẤU "—") */
                        <div
                          className="h-[88px] min-h-[88px] w-full rounded-lg border select-none"
                          style={{
                            backgroundColor: EMPTY_SHIFT_CELL.bg,
                            borderColor: EMPTY_SHIFT_CELL.border,
                          }}
                        />
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* ========================================================= */}
      {/* BẢNG CHÚ THÍCH DƯỚI LỊCH (THEO DANH MỤC CA US10)          */}
      {/* ========================================================= */}
      {shouldShowLegend && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 bg-slate-50/60 px-4 py-3 text-[14px] text-slate-600">
          <span className="font-medium text-slate-700">Chú thích:</span>
          {shiftList.map((s) => {
            const col = getShiftColors(s);
            return (
              <span key={s.id || s.name} className="inline-flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-sm border"
                  style={{ backgroundColor: col.bg, borderColor: col.border }}
                />
                <span>
                  Ca {s.name} ({s.start || s.startTime} – {s.end || s.endTime})
                </span>
              </span>
            );
          })}
          <span className="inline-flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm border border-purple-400 bg-purple-100" />
            <span>Nghỉ phép (Đã duyệt)</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span
              className="h-3 w-3 rounded-sm border border-[#0F172A]"
              style={{ backgroundColor: TODAY_HIGHLIGHT.bg }}
            />
            <span>Cột Hôm nay</span>
          </span>
        </div>
      )}
    </div>
  );
}
