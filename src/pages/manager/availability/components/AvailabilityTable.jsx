// =============================================================================
// FILE NÀY LÀM GÌ: Bảng hiển thị ma trận khả năng làm việc theo tuần (tái sử dụng WeekGrid)
// Tầng: Thành phần hiển thị (Component)
// Liên quan: US09 (Quản lý Khả năng làm việc của nhân viên)
// =============================================================================

import { useMemo } from "react";
import WeekGrid from "../../../../components/WeekGrid";
import { getSlotStatus } from "../availabilityHelpers.js";

export default function AvailabilityTable({
  days = [],
  shifts = [],
  employees = [],
  onSelectEmployee,
  legend = null,
}) {
  // 2 cột tổng hợp ở cuối bảng: "Ca rảnh" và "Ca bận"
  const summaryColumns = useMemo(
    () => [
      {
        key: "availableShifts",
        label: "Ca rảnh",
        width: 76,
        cellClassName: "font-semibold text-emerald-700 bg-emerald-50/20",
        render: (emp) => {
          if (!emp.registered) return <span className="font-normal text-slate-400">0</span>;
          const count = Object.values(emp.slots || {}).filter((v) => v === "available").length;
          return count;
        },
      },
      {
        key: "busyShifts",
        label: "Ca bận",
        width: 76,
        cellClassName: "font-semibold text-rose-700 bg-rose-50/20",
        render: (emp) => {
          if (!emp.registered) return <span className="font-normal text-slate-400">0</span>;
          const count = Object.values(emp.slots || {}).filter((v) => v === "busy").length;
          return count;
        },
      },
    ],
    []
  );

  if (employees.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Không tìm thấy nhân viên nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <WeekGrid
      days={days}
      employees={employees}
      employeeWidth={210}
      dayMinWidth={100}
      legend={legend}
      summaryColumns={summaryColumns}
      onEmployeeClick={onSelectEmployee}
      renderCell={(emp, d, index) => {
        // 1. Trường hợp nhân viên chưa đăng ký: hiển thị ô xám nét đứt
        if (!emp.registered) {
          return (
            <div
              className="flex h-11 w-full items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-100/70 text-[12px] font-medium text-slate-400"
              title={`${emp.name}: Chưa gửi đăng ký (${d.label || d.dayName || ""})`}
            >
              Chưa đăng ký
            </div>
          );
        }

        const dayIdx = d.dayIndex !== undefined ? d.dayIndex : index;
        const shiftStatuses = shifts.map((s) => ({
          shift: s,
          status: getSlotStatus(emp, dayIdx, s.name),
        }));

        // 2. Trường hợp cả 3 ca bận: tô hồng nhạt cả ô và ghi "Bận cả ngày"
        const isAllBusy = shiftStatuses.length > 0 && shiftStatuses.every((item) => item.status === "busy");
        if (isAllBusy) {
          return (
            <div
              className="flex h-11 w-full items-center justify-center rounded-lg border border-rose-200 bg-rose-50 p-1 text-center transition"
              title={`${emp.name}: Bận cả ngày (${d.label || d.dayName || ""})`}
            >
              <span className="text-[12px] font-semibold text-rose-700">Bận cả ngày</span>
            </div>
          );
        }

        // 3. Trường hợp bình thường: 1 ô chứa 3 chip nhỏ S / C / T với màu pastel chuẩn
        return (
          <div className="flex h-11 w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200/80 bg-white p-1">
            {shiftStatuses.map(({ shift: s, status }) => {
              const isAvail = status === "available";
              const shortLabel = s.name.charAt(0); // "S", "C", "T"
              return (
                <span
                  key={s.name}
                  title={`${emp.name}: Ca ${s.name} - ${isAvail ? "Rảnh" : "Bận"} (${d.label || d.dayName || ""})`}
                  className={`flex h-8 flex-1 min-w-[24px] items-center justify-center rounded border text-[12px] font-semibold transition ${
                    isAvail
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : "border-rose-200 bg-rose-50 text-rose-700"
                  }`}
                >
                  {shortLabel}
                </span>
              );
            })}
          </div>
        );
      }}
    />
  );
}
