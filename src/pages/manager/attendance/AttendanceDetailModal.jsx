import { useEffect, useMemo, useState } from "react";
import { initialsOf } from "../../../utils/format";
import {
  STATUS_META,
  STATUS_LIST,
  STATUS_VI,
  STATUS_HEX,
  toMin,
  fmtDuration,
  dateKey,
  roleVi,
  AX_TICKS,
  pct,
  schedParts,
} from "./attendanceData";
import AttendanceShiftItem from "./components/AttendanceShiftItem";
import AttendanceAdjustModal from "./components/AttendanceAdjustModal";
import AttendanceHistoryModal from "./components/AttendanceHistoryModal";

/* eslint-disable react-refresh/only-export-components */
export { STATUS_META, STATUS_LIST, STATUS_VI, STATUS_HEX, toMin, fmtDuration, initialsOf };

export function StatusBadge({ status }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${m?.badge || "bg-slate-100 text-slate-700"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m?.dot || "bg-slate-400"}`} />
      {status}
    </span>
  );
}

export const Dot = ({ status, size = 10 }) => (
  <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, backgroundColor: STATUS_HEX[status] || "#94a3b8" }} />
);

export function PlainStatus({ status }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[14px] font-medium text-slate-900">
      <Dot status={status} />
      {STATUS_VI[status] ?? status}
    </span>
  );
}

/**
 * Hộp thoại chi tiết chấm công nhân viên (US24 / US25)
 */
export default function AttendanceDetailModal({
  open,
  employeeId,
  focusRowId,
  employees = [],
  rows = [],
  periodLabel,
  onClose,
  onNavigate,
  onSaved,
}) {
  const [adjusting, setAdjusting] = useState(null);
  const [historyRow, setHistoryRow] = useState(null);

  const openAdjust = (row) => setAdjusting(row);
  const openHistory = (row) => setHistoryRow(row);

  useEffect(() => {
    if (!open || !focusRowId) return;
    const r = rows.find((x) => x.id === focusRowId);
    if (r) queueMicrotask(() => openAdjust(r));
  }, [open, focusRowId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === "Escape" && !adjusting && !historyRow && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, adjusting, historyRow, onClose]);

  const list = useMemo(
    () =>
      rows
        .filter((r) => r.employeeId === employeeId)
        .sort((a, b) => dateKey(b.date).localeCompare(dateKey(a.date)) || (schedParts(b)[0] ?? 0) - (schedParts(a)[0] ?? 0)),
    [rows, employeeId]
  );

  const stats = useMemo(() => {
    const counts = Object.fromEntries(STATUS_LIST.map((s) => [s, 0]));
    let actualMin = 0;
    list.forEach((r) => {
      counts[r.status] = (counts[r.status] ?? 0) + 1;
      const a = toMin(r.checkIn);
      const b = toMin(r.checkOut);
      if (a != null && b != null && b > a) actualMin += b - a;
    });
    return { counts, actualMin };
  }, [list]);

  if (!open || !employeeId) return null;

  const emp = employees.find((e) => e.id === employeeId);
  const name = emp?.name ?? list[0]?.employeeName ?? employeeId;
  const idx = employees.findIndex((e) => e.id === employeeId);
  const go = (step) => {
    if (idx < 0 || employees.length === 0) return;
    onNavigate?.(employees[(idx + step + employees.length) % employees.length].id);
  };

  const navBtn = "grid h-9 w-9 place-items-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40";
  const icon = "h-4 w-4";

  return (
    <>
      <div
        className="fixed inset-0 z-[45] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center"
        onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
      >
        <div role="dialog" aria-modal="true" aria-label={`Chi tiết chấm công - ${name}`} className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-slate-100 text-[15px] font-semibold text-slate-700">{initialsOf(name)}</span>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 text-[17px] font-semibold text-slate-900">
                  {name}
                  {emp?.roleTag && <span className="rounded border border-slate-300 px-2 py-0.5 text-[12px] font-medium text-slate-700">{roleVi(emp.roleTag)}</span>}
                </p>
                <p className="text-[14px] text-slate-600">{employeeId}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-1 text-[14px] tabular-nums text-slate-600">{idx >= 0 ? `${idx + 1} / ${employees.length}` : ""}</span>
              <button type="button" className={navBtn} onClick={() => go(-1)} disabled={employees.length < 2} aria-label="Nhân viên trước">
                <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
              </button>
              <button type="button" className={navBtn} onClick={() => go(1)} disabled={employees.length < 2} aria-label="Nhân viên sau">
                <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
              </button>
              <button type="button" className={navBtn} onClick={onClose} aria-label="Đóng">
                <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              </button>
            </div>
          </div>

          <div className="overflow-y-auto px-6 py-5">
            <p className="text-[14px] text-slate-600">
              Kỳ xem: <span className="font-semibold text-slate-900">{periodLabel ?? "—"}</span> • {list.length} ca
            </p>

            {/* Thẻ thống kê */}
            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-lg border border-slate-300 bg-slate-50 px-4 py-2.5">
                <span className="text-[15px] font-medium text-slate-800">Tổng giờ làm</span>
                <span className="text-[18px] font-semibold tabular-nums text-slate-900">{fmtDuration(stats.actualMin)}</span>
              </div>
              {STATUS_LIST.map((s) => (
                <div key={s} className="flex items-center justify-between rounded-lg border border-slate-300 px-4 py-2.5">
                  <span className="flex items-center gap-2 text-[15px] text-slate-800">
                    <Dot status={s} />
                    {STATUS_VI[s]}
                  </span>
                  <span className="text-[18px] font-semibold tabular-nums text-slate-900">
                    {stats.counts[s]}
                    <span className="ml-1 text-[14px] font-normal text-slate-600">ca</span>
                  </span>
                </div>
              ))}
            </div>

            {/* Chú thích màu */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-200 pt-5">
              <span className="flex items-center gap-2 text-[14px] text-slate-700">
                <span className="inline-block h-2.5 w-5 rounded-sm bg-slate-200" />
                Khung giờ của ca
              </span>
              {STATUS_LIST.map((s) => (
                <span key={s} className="flex items-center gap-2 text-[14px] text-slate-700">
                  <Dot status={s} />
                  {STATUS_VI[s]}
                </span>
              ))}
            </div>

            {list.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-slate-300 py-10 text-center text-[14px] text-slate-500">Không có ca nào trong kỳ đã chọn.</p>
            ) : (
              <>
                {/* Trục giờ */}
                <div className="mt-4 grid grid-cols-[64px_1fr_64px] gap-3">
                  <span />
                  <div className="relative h-4">
                    {AX_TICKS.map((h) => (
                      <span key={h} className="absolute -translate-x-1/2 text-[12px] tabular-nums text-slate-500" style={{ left: `${pct(h * 60)}%` }}>
                        {String(h).padStart(2, "0")}:00
                      </span>
                    ))}
                  </div>
                  <span />
                </div>

                {/* Danh sách ca làm việc theo ngày */}
                <ul className="divide-y divide-slate-200">
                  {list.map((r) => (
                    <AttendanceShiftItem
                      key={r.id}
                      row={r}
                      onAdjust={openAdjust}
                      onHistory={openHistory}
                    />
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Form điều chỉnh (US25) */}
      {adjusting && (
        <AttendanceAdjustModal
          key={adjusting.id}
          adjusting={adjusting}
          onClose={() => setAdjusting(null)}
          onSaved={onSaved}
        />
      )}

      {/* Lịch sử điều chỉnh */}
      {historyRow && (
        <AttendanceHistoryModal
          key={historyRow.id}
          historyRow={historyRow}
          onClose={() => setHistoryRow(null)}
        />
      )}
    </>
  );
}