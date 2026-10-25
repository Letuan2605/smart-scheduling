// US09 - Bảng hiển thị ma trận khả năng làm việc theo tuần (Chuẩn theo UI_RULES)
import { roleLabel, StatusBadge } from "../../../../components/PageKit";
import { Avatar } from "../../../../components/TableKit";

export default function AvailabilityTable({ days, shifts, employees, onSelectEmployee }) {
  if (employees.length === 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        Không tìm thấy nhân viên nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[960px] border-collapse text-center text-[13.5px]">
        <thead>
          {/* Hàng 1: Tiêu đề các ngày trong tuần */}
          <tr className="border-b border-slate-200 bg-slate-50 text-slate-700">
            <th
              rowSpan={2}
              className="sticky left-0 z-10 w-60 border-r border-slate-200 bg-slate-50 px-4 py-3 text-left text-[13px] font-semibold text-slate-600"
            >
              Nhân viên ({employees.length})
            </th>
            {days.map((d) => (
              <th
                key={d.dayIndex}
                colSpan={shifts.length}
                className="border-r border-slate-200 px-2 py-2 font-semibold text-slate-800 last:border-r-0"
              >
                <div>{d.dayName}</div>
                <div className="text-[11px] font-normal text-slate-500">{d.dateVn}</div>
              </th>
            ))}
          </tr>

          {/* Hàng 2: Tiêu đề từng ca làm việc trong ngày */}
          <tr className="border-b border-slate-200 bg-slate-50/60 text-[11.5px] font-medium text-slate-600">
            {days.map((d) =>
              shifts.map((s) => (
                <th
                  key={`${d.dayIndex}_${s.id || s.name}`}
                  className="border-r border-slate-100 px-1 py-1.5 last:border-r-slate-200"
                  title={`${s.name} (${s.start} - ${s.end})`}
                >
                  {s.name}
                </th>
              ))
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100 text-slate-800">
          {employees.map((emp) => {
            const isRegistered = emp.registered;

            return (
              <tr key={emp.id} className="transition-colors hover:bg-slate-50/80">
                {/* Cột 1: Thông tin nhân viên */}
                <td className="sticky left-0 z-10 border-r border-slate-200 bg-white px-4 py-3 text-left">
                  <div className="flex items-center gap-2.5">
                    {emp.avatar ? (
                      <img
                        src={emp.avatar}
                        alt={emp.name}
                        className="h-9 w-9 shrink-0 rounded-full object-cover border border-slate-200"
                      />
                    ) : (
                      <Avatar name={emp.name} size="md" />
                    )}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => onSelectEmployee(emp)}
                        className="truncate text-[13.5px] font-semibold text-slate-900 hover:text-[#3F62C4] hover:underline cursor-pointer block text-left"
                        title="Bấm để xem Role_Tag và thời điểm gửi đăng ký"
                      >
                        {emp.name}
                      </button>
                      <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.2 text-[11px] font-medium text-slate-600">
                          {roleLabel(emp.roleTag)}
                        </span>
                        {!isRegistered && (
                          <StatusBadge tone="neutral" className="text-[10.5px] py-0 px-1.5">
                            Chưa đăng ký
                          </StatusBadge>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                {/* Các cột ca của từng ngày */}
                {days.map((d) =>
                  shifts.map((s) => {
                    if (!isRegistered) {
                      return (
                        <td
                          key={`${d.dayIndex}_${s.id || s.name}`}
                          className="border-r border-slate-100 bg-slate-100/60 p-1 text-slate-400"
                          title={`${emp.name}: Chưa gửi đăng ký tuần này`}
                        >
                          <span className="inline-block text-[12px] select-none text-slate-400 font-medium">
                            —
                          </span>
                        </td>
                      );
                    }

                    const slotStatus = emp.slots?.[`${d.dayIndex}_${s.name}`];
                    const isAvail = slotStatus === "available";

                    return (
                      <td
                        key={`${d.dayIndex}_${s.id || s.name}`}
                        className="border-r border-slate-100 p-1.5"
                      >
                        {isAvail ? (
                          <span
                            className="inline-flex h-6 w-full items-center justify-center rounded-md bg-emerald-50 px-1 text-[11.5px] font-semibold text-emerald-700 border border-emerald-200"
                            title={`${emp.name} rảnh ca ${s.name} ${d.dayName}`}
                          >
                            Rảnh
                          </span>
                        ) : (
                          <span
                            className="inline-flex h-6 w-full items-center justify-center rounded-md bg-rose-50 px-1 text-[11.5px] font-semibold text-rose-700 border border-rose-200"
                            title={`${emp.name} bận ca ${s.name} ${d.dayName}`}
                          >
                            Bận
                          </span>
                        )}
                      </td>
                    );
                  })
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
