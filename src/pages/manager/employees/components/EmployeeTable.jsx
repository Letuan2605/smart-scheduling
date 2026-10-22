import { RowActions, StatusPill } from "../../../../components/TableKit";
import { initialsOf } from "../../../../utils/format";
import { fmtBirth, STATUS_HEX } from "../employeeData";

const th = "px-4 py-3.5 text-left text-[13px] font-semibold text-slate-600 bg-slate-50 border-b border-slate-200";

/**
 * Bảng hiển thị danh sách nhân viên
 */
export default function EmployeeTable({
  pageRows = [],
  onRowClick,
  menuItems,
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[860px] text-[14px]">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200">
            <th className={th}>Nhân viên</th>
            <th className={th}>Vai trò</th>
            <th className={th}>Loại hợp đồng</th>
            <th className={th}>Ngày sinh</th>
            <th className={th}>Tài khoản</th>
            <th className={th}>Trạng thái</th>
            <th className={`${th} text-right`} />
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-[14px] text-slate-800">
          {pageRows.map((emp) => {
            const locked = emp.account?.status === "locked";
            return (
              <tr
                key={emp.id}
                onClick={() => onRowClick(emp)}
                className="cursor-pointer transition-colors hover:bg-slate-50/80"
              >
                <td className="px-4 py-3.5">
                  <span className="flex items-center gap-3">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-semibold text-slate-600">
                      {initialsOf(emp.name)}
                    </span>
                    <span>
                      <span className="block font-medium">{emp.name}</span>
                      <span className="block text-[12px] text-slate-500">
                        {emp.id} • {emp.phone}
                      </span>
                    </span>
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5">{emp.role}</td>
                <td className="whitespace-nowrap px-4 py-3.5">{emp.contract}</td>
                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{fmtBirth(emp.birthDate)}</td>
                <td className="px-4 py-3.5">
                  {emp.account ? (
                    <>
                      <StatusPill hex={locked ? "#f43f5e" : "#10b981"}>{locked ? "Đã khóa" : "Đã cấp"}</StatusPill>
                      <span className="mt-1 block text-[12px] text-slate-500">{emp.account.email}</span>
                    </>
                  ) : (
                    <span className="text-slate-400">Chưa cấp</span>
                  )}
                </td>
                <td className="px-4 py-3.5">
                  <StatusPill hex={STATUS_HEX[emp.status]}>{emp.status}</StatusPill>
                </td>
                <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                  <RowActions label={`Thao tác với ${emp.name}`} items={menuItems(emp)} />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
