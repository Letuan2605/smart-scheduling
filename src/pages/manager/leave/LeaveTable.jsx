import { useState } from "react";
import RowActionMenu from "../../../components/RowActionMenu";
import StatusPill from "../../../components/StatusPill";
import { roleLabel } from "./LeaveModals";
import { STATUS_META, initialsOf } from "./leaveShared";

const th = "px-4 py-3 text-left text-[13px] font-semibold text-slate-600";

// Cột "Người thay": tùy trạng thái đơn mà hiện người thay, chữ chờ xác nhận, hoặc nút xem gợi ý.
function Replacement({ req, onOpen }) {
  const { status } = req;
  if (status === "rejected") return <span className="text-slate-400">—</span>;
  if (status === "replacement_confirmed" || status === "replacement_pending")
    return (
      <>
        <span className="block font-medium">{req.replacementName}</span>
        <span className="block text-[12px] text-slate-500">{status === "replacement_pending" ? "Đang chờ xác nhận" : req.replacementRole}</span>
      </>
    );
  if (req.openShiftCreated) return <span>Đã đăng ca trực mở</span>;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(req);
      }}
      className="whitespace-nowrap font-medium text-blue-700 hover:underline"
    >
      {status === "pending" ? "Xem gợi ý của AI" : "AI gợi ý người thay"}
    </button>
  );
}

// Bảng danh sách đơn. Bấm vào dòng để mở chi tiết; mọi thao tác khác nằm trong menu "⋮" cuối dòng.
export default function LeaveTable({ rows, onOpen, onApprove, onReject }) {
  const [menu, setMenu] = useState(null); // { req, anchor }

  const openMenu = (e, req) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setMenu((m) => (m?.req.id === req.id ? null : { req, anchor: { right: r.right, top: r.top, bottom: r.bottom } }));
  };

  const menuItems = (req) => [
    { label: "Xem chi tiết", onClick: () => onOpen(req) },
    ...(req.status === "pending"
      ? [
          { label: "Duyệt đơn", onClick: () => onApprove(req.id) },
          { label: "Từ chối đơn", danger: true, onClick: () => onReject(req) },
        ]
      : []),
  ];

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-[14px]">
          <thead>
            <tr className="bg-slate-50">
              <th className={`${th} rounded-l-lg`}>Nhân viên</th>
              <th className={th}>Ca xin nghỉ</th>
              <th className={th}>Lý do</th>
              <th className={th}>Người thay (AI)</th>
              <th className={th}>Trạng thái</th>
              <th className={`${th} rounded-r-lg`} />
            </tr>
          </thead>
          <tbody>
            {rows.map((req) => {
              const meta = STATUS_META[req.status] ?? { label: req.status, hex: "#94a3b8" };
              return (
                <tr
                  key={req.id}
                  onClick={() => onOpen(req)}
                  className="cursor-pointer border-b border-slate-100 text-slate-900 transition-colors last:border-0 hover:bg-slate-50"
                >
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="flex items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-semibold text-slate-600">
                        {initialsOf(req.employeeName)}
                      </span>
                      <span>
                        <span className="block font-medium">{req.employeeName}</span>
                        <span className="block text-[12px] text-slate-500">{req.employeeId} • {roleLabel(req.roleTag)}</span>
                      </span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <span className="tabular-nums">{req.shiftDate}</span>
                    <span className="block text-[12px] text-slate-500">
                      {req.shiftName} ({req.shiftTime}) • {req.leaveType === "emergency" ? "Đột xuất" : "Kế hoạch"}
                    </span>
                  </td>
                  <td className="max-w-xs px-4 py-3.5">
                    <span className="line-clamp-2" title={req.reason}>{req.reason}</span>
                    <span className="block text-[12px] text-slate-500">Gửi lúc: {req.createdAt}</span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5"><Replacement req={req} onOpen={onOpen} /></td>
                  <td className="px-4 py-3.5"><StatusPill hex={meta.hex} className="w-40 justify-center">{meta.label}</StatusPill></td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      type="button"
                      data-row-menu-trigger
                      aria-label={`Thao tác với đơn của ${req.employeeName}`}
                      aria-haspopup="menu"
                      onClick={(e) => openMenu(e, req)}
                      className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                        <circle cx="12" cy="5" r="1.6" /><circle cx="12" cy="12" r="1.6" /><circle cx="12" cy="19" r="1.6" />
                      </svg>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {menu && <RowActionMenu anchor={menu.anchor} items={menuItems(menu.req)} onClose={() => setMenu(null)} />}
    </>
  );
}
