import { useState } from "react";
import RowActionMenu from "../../../components/RowActionMenu";
import StatusPill from "../../../components/StatusPill";
import { STATUS_META, dateBrief, initialsOf, shiftBrief } from "./exchangeShared";

const th = "whitespace-nowrap px-2.5 py-3 text-left text-[13px] font-semibold text-slate-600";
const td = "whitespace-nowrap px-2.5 py-3.5 align-middle";

// Người trong yêu cầu: avatar chữ cái + tên + vai trò
function Person({ name, role, tag }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-100 text-[12px] font-semibold text-slate-600">
        {initialsOf(name)}
      </span>
      <span>
        <span className="block font-medium">{name}</span>
        <span className="block text-[12px] text-slate-500">{role} • {tag}</span>
      </span>
    </span>
  );
}

// Ca làm: ngày ở trên, tên ca và giờ ở dưới. Không có ca nghĩa là người nhận chỉ trực thay.
function Shift({ shift }) {
  if (!shift) {
    return (
      <>
        <span className="block">Trực thay ca</span>
        <span className="block text-[12px] text-slate-500">Không đổi lại ca</span>
      </>
    );
  }
  return (
    <>
      <span className="block tabular-nums">{dateBrief(shift.date)}</span>
      <span className="block text-[12px] text-slate-500">{shiftBrief(shift)}</span>
    </>
  );
}

// Bảng yêu cầu đổi ca. Bấm vào dòng để mở chi tiết; thao tác khác nằm trong menu "⋮" cuối dòng.
export default function ExchangeTable({ rows, onOpen, onApprove, onReject }) {
  const [menu, setMenu] = useState(null); // { req, anchor }

  const openMenu = (e, req) => {
    e.stopPropagation();
    const r = e.currentTarget.getBoundingClientRect();
    setMenu((m) => (m?.req.id === req.id ? null : { req, anchor: { right: r.right, top: r.top, bottom: r.bottom } }));
  };

  const menuItems = (req) => [
    { label: "Xem chi tiết", onClick: () => onOpen(req) },
    ...(req.status === "pending_manager"
      ? [
          { label: "Phê duyệt", onClick: () => onApprove(req.id) },
          { label: "Từ chối", danger: true, onClick: () => onReject(req) },
        ]
      : []),
  ];

  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-[14px]">
          <thead>
            <tr className="bg-slate-50">
              <th className={`${th} rounded-l-lg`}>Người xin đổi</th>
              <th className={th}>Ca xin đổi</th>
              <th className={th}>Người nhận đổi</th>
              <th className={th}>Ca nhận</th>
              <th className={th}>Hình thức & lý do</th>
              <th className={th}>Trạng thái</th>
              <th className={`${th} rounded-r-lg`} />
            </tr>
          </thead>
          <tbody>
            {rows.map((req) => {
              const meta = STATUS_META[req.status] ?? STATUS_META.cancelled;
              return (
                <tr
                  key={req.id}
                  onClick={() => onOpen(req)}
                  className="cursor-pointer border-b border-slate-100 text-slate-900 transition-colors last:border-0 hover:bg-slate-50"
                >
                  <td className={td}><Person name={req.requesterName} role={req.requesterRole} tag={req.requesterRoleTag} /></td>
                  <td className={td}><Shift shift={req.requesterShift} /></td>
                  <td className={td}><Person name={req.targetEmployeeName} role={req.targetEmployeeRole} tag={req.targetEmployeeRoleTag} /></td>
                  <td className={td}><Shift shift={req.targetShift} /></td>
                  <td className="min-w-[170px] max-w-xs px-2.5 py-3.5 align-middle">
                    <span className="block font-medium">{req.exchangeType === "swap" ? "Hoán đổi 2 ca" : "Nhờ làm thay ca"}</span>
                    <span className="line-clamp-2 text-slate-700" title={req.reason}>{req.reason || "Không ghi lý do."}</span>
                    {req.rejectReason && <span className="block text-[12px] font-medium text-rose-600">Lý do từ chối: {req.rejectReason}</span>}
                    <span className="block text-[12px] text-slate-500">{req.id} • {req.createdAt}</span>
                  </td>
                  <td className={td}>
                    <StatusPill hex={meta.hex} className="w-40 justify-center">{meta.label}</StatusPill>
                    {req.status === "pending_manager" && req.peerRespondedAt && (
                      <span className="mt-1 block text-[12px] text-slate-500">Đồng nghiệp OK {req.peerRespondedAt.split(" ")[1]}</span>
                    )}
                  </td>
                  <td className="px-2.5 py-3.5 text-right align-middle">
                    <button
                      type="button"
                      data-row-menu-trigger
                      aria-label={`Thao tác với yêu cầu ${req.id}`}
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
