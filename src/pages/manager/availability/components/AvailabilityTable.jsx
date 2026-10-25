// US09 - Bảng ma trận khả năng làm việc theo tuần (Tái sử dụng WeekGrid theo UI_RULES)
import { useMemo } from "react";
import WeekGrid from "../../../../components/WeekGrid";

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
      dayMinWidth={96}
      legend={legend}
      summaryColumns={summaryColumns}
      onEmployeeClick={onSelectEmployee}
      renderCell={(emp, d) => (
        <div className="flex flex-col gap-1 p-0.5">
          {shifts.map((s) => {
            if (!emp.registered) {
              return (
                <div
                  key={s.name}
                  className="flex h-5 items-center justify-between rounded border border-dashed border-slate-200 bg-slate-100/70 px-1.5 text-[10.5px] font-medium text-slate-400"
                  title={`${emp.name}: Chưa gửi đăng ký (${s.name})`}
                >
                  <span className="font-medium text-slate-500">{s.name}</span>
                  <span>—</span>
                </div>
              );
            }

            const slotStatus = emp.slots?.[`${d.dayIndex}_${s.name}`];
            const isAvail = slotStatus === "available";

            return (
              <div
                key={s.name}
                className={`flex h-5 items-center justify-between rounded border px-1.5 text-[10.5px] font-semibold ${
                  isAvail
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-rose-200 bg-rose-50 text-rose-700"
                }`}
                title={`${emp.name} ${isAvail ? "Rảnh" : "Bận"} ca ${s.name} ${d.label || d.dayName}`}
              >
                <span className="font-medium text-slate-600">{s.name}</span>
                <span>{isAvail ? "Rảnh" : "Bận"}</span>
              </div>
            );
          })}
        </div>
      )}
    />
  );
}
