import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { adjustAttendance, getAttendanceHistory } from "../../../services/attendanceService";
import Modal from "../../../components/Modal";
import Loading from "../../../components/Loading";
import Table from "../../../components/Table";
import Button from "../../../components/Button";
import { Field, inputClass } from "../../../components/FilterBar";

// US24/US25 - Chi tiết chấm công của một nhân viên.
// Giao diện: đơn giản, nền trắng, màu trung tính; màu chỉ dùng để phân biệt trạng thái.

/* eslint-disable react-refresh/only-export-components */

// ---------- dùng chung với AttendancePage (giữ nguyên) ----------
export const STATUS_META = {
  "On-Time": { badge: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", tint: "bg-emerald-50 text-emerald-600", num: "text-emerald-600", ring: "ring-emerald-300", icon: "clipboardCheck" },
  Late: { badge: "bg-amber-50 text-amber-700", dot: "bg-amber-500", tint: "bg-amber-50 text-amber-600", num: "text-amber-600", ring: "ring-amber-300", icon: "clock" },
  "Early-Departure": { badge: "bg-sky-50 text-sky-700", dot: "bg-sky-500", tint: "bg-sky-50 text-sky-600", num: "text-sky-600", ring: "ring-sky-300", icon: "calendar" },
  Absent: { badge: "bg-rose-50 text-rose-700", dot: "bg-rose-500", tint: "bg-rose-50 text-rose-600", num: "text-rose-600", ring: "ring-rose-300", icon: "fileText" },
  "Missing-Checkout": { badge: "bg-violet-50 text-violet-700", dot: "bg-violet-500", tint: "bg-violet-50 text-violet-600", num: "text-violet-600", ring: "ring-violet-300", icon: "userPlus" },
};
export const STATUS_LIST = Object.keys(STATUS_META);

export function StatusBadge({ status }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ${m?.badge || "bg-slate-100 text-slate-700"}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${m?.dot || "bg-slate-400"}`} />
      {status}
    </span>
  );
}

export const initialsOf = (name = "") => {
  const p = name.trim().split(/\s+/).filter(Boolean);
  return p.length === 0 ? "?" : (p.length === 1 ? p[0].slice(0, 2) : p[0][0] + p[p.length - 1][0]).toUpperCase();
};

export const toMin = (hhmm) => {
  if (!hhmm || !String(hhmm).includes(":")) return null;
  const [h, m] = String(hhmm).split(":").map(Number);
  return h * 60 + m;
};
export const fmtDuration = (min) => (min == null || min < 0 ? "—" : `${Math.floor(min / 60)}g${String(min % 60).padStart(2, "0")}`);
const dateKey = (vn) => vn.split("/").reverse().join("-"); // dd/mm/yyyy -> yyyy-mm-dd
const schedParts = (r) => String(r.scheduled ?? "").split(/\s*[-–]\s*/).map(toMin);

// Tên hiển thị (tiếng Việt) và MỘT màu duy nhất cho mỗi trạng thái -
// dùng chung cho ô số liệu, chú thích, thanh thời gian và huy hiệu nên luôn khớp nhau.
export const STATUS_VI = {
  "On-Time": "Đúng giờ",
  Late: "Đi trễ",
  "Early-Departure": "Về sớm",
  Absent: "Vắng mặt",
  "Missing-Checkout": "Thiếu giờ ra",
};
export const STATUS_HEX = {
  "On-Time": "#10b981",
  Late: "#f59e0b",
  "Early-Departure": "#0ea5e9",
  Absent: "#f43f5e",
  "Missing-Checkout": "#8b5cf6",
};

const ROLE_VI = { Shift_Leader: "Quản lý ca", Barista: "Pha chế", Cashier: "Thu ngân", Waiter: "Phục vụ", Manager: "Quản lý" };
const roleVi = (r) => ROLE_VI[r] ?? String(r).replace(/_/g, " ");

export const Dot = ({ status, size = 10 }) => (
  <span className="inline-block shrink-0 rounded-full" style={{ width: size, height: size, backgroundColor: STATUS_HEX[status] || "#94a3b8" }} />
);

// Huy hiệu trạng thái dùng riêng trong khung chi tiết: nền trắng, viền mảnh, chấm màu
export function PlainStatus({ status }) {
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 text-[14px] font-medium text-slate-900">
      <Dot status={status} />
      {STATUS_VI[status] ?? status}
    </span>
  );
}

// ---------- đường thời gian ----------
const AX_START = 6 * 60;
const AX_END = 23 * 60;
const AX_TICKS = [6, 10, 14, 18, 22];
const pct = (m) => Math.min(100, Math.max(0, ((m - AX_START) / (AX_END - AX_START)) * 100));

function Segment({ from, to, className = "", style }) {
  if (from == null || to == null || to <= from) return null;
  return <div className={`absolute inset-y-0 ${className}`} style={{ left: `${pct(from)}%`, width: `${pct(to) - pct(from)}%`, ...style }} />;
}

// Thanh thời gian: nền xám = khung giờ của ca; phần màu = thời gian đã làm, màu theo ĐÚNG trạng thái của ca đó
function DayBar({ row }) {
  const [s, e] = schedParts(row);
  const inMin = toMin(row.checkIn);
  const outMin = toMin(row.checkOut);
  const color = STATUS_HEX[row.status] || "#94a3b8";
  const absent = row.status === "Absent";
  const missing = row.status === "Missing-Checkout";
  return (
    <div className="relative h-7 overflow-hidden rounded bg-slate-100" role="img" aria-label={`${STATUS_VI[row.status] ?? row.status}: ${row.checkIn || "—"} đến ${row.checkOut || "—"}`}>
      <Segment from={s} to={e} className="bg-slate-200" />
      {absent && (
        <>
          <Segment from={s} to={e} style={{ backgroundColor: color }} />
          <span className="absolute inset-0 grid place-items-center text-[13px] font-semibold text-white">Vắng mặt</span>
        </>
      )}
      {!absent && inMin != null && (
        missing ? (
          <Segment from={inMin} to={e} style={{ background: `repeating-linear-gradient(45deg,${color},${color} 4px,#ddd6fe 4px,#ddd6fe 8px)` }} />
        ) : (
          <Segment from={inMin} to={outMin} style={{ backgroundColor: color }} />
        )
      )}
    </div>
  );
}

function dayLabel(vn) {
  const [d, m, y] = vn.split("/").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((today - date) / 86400000);
  if (diff === 0) return "Hôm nay";
  if (diff === 1) return "Hôm qua";
  const names = ["Chủ nhật", "Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7"];
  return `${names[date.getDay()]}, ${vn.slice(0, 5)}`;
}

const historyColumns = [
  { key: "at", label: "Thời điểm" },
  { key: "by", label: "Người sửa" },
  { key: "before", label: "Trước" },
  { key: "after", label: "Sau" },
  { key: "reason", label: "Lý do" },
];

// ---------- thành phần chính ----------
// props: open, employeeId, focusRowId, employees, rows, periodLabel, onClose, onNavigate(id), onSaved(message)
export default function AttendanceDetailModal({ open, employeeId, focusRowId, employees = [], rows = [], periodLabel, onClose, onNavigate, onSaved }) {
  const { user } = useAuth();

  const [adjusting, setAdjusting] = useState(null);
  const [form, setForm] = useState({ checkIn: "", checkOut: "", reason: "" });
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [historyRow, setHistoryRow] = useState(null);
  const [history, setHistory] = useState(null);

  const openAdjust = (row) => {
    setAdjusting(row);
    setForm({ checkIn: row.checkIn, checkOut: row.checkOut, reason: "" });
    setFormError("");
  };

  const openHistory = (row) => {
    setHistoryRow(row);
    setHistory(null);
    getAttendanceHistory(row.id)
      .then(setHistory)
      .catch(() => setHistory([]));
  };

  const handleSave = async () => {
    setSaving(true);
    setFormError("");
    try {
      await adjustAttendance(adjusting.id, {
        checkIn: form.checkIn,
        checkOut: form.checkOut,
        reason: form.reason,
        modifier: user?.id ?? user?.name ?? "manager",
      });
      setAdjusting(null);
      onSaved?.("Đã lưu điều chỉnh chấm công. Số liệu tổng hợp giờ làm đã được cập nhật.");
    } catch (err) {
      setFormError(err?.message ?? "Không lưu được điều chỉnh. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  // Bấm ô trong "Bảng chấm công" -> mở thẳng form điều chỉnh
  useEffect(() => {
    if (!open || !focusRowId) return;
    const r = rows.find((x) => x.id === focusRowId);
    if (r) queueMicrotask(() => openAdjust(r));
  }, [open, focusRowId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Esc để đóng (khi không có form con đang mở)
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
      <div className="fixed inset-0 z-[45] flex items-start justify-center overflow-y-auto bg-slate-900/50 p-4 sm:items-center" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
        <div role="dialog" aria-modal="true" aria-label={`Chi tiết chấm công - ${name}`} className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
          {/* Đầu thẻ */}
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

            {/* Ô số liệu: gọn, một dòng; tên bên trái, số bên phải, cỡ chữ cân đối */}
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

            {/* Chú thích thanh thời gian: dùng đúng màu của các ô trạng thái phía trên */}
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

                {/* Danh sách ngày: phân cách bằng đường kẻ, không bọc khung */}
                <ul className="divide-y divide-slate-200">
                  {list.map((r) => {
                    const [s, e] = schedParts(r);
                    const a = toMin(r.checkIn);
                    const b = toMin(r.checkOut);
                    return (
                      <li key={r.id} className="py-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[15px] font-semibold text-slate-900">
                            {dayLabel(r.date)}
                            <span className="ml-2 text-[14px] font-normal text-slate-600">
                              Ca {String(r.shiftName).toLowerCase()} • {r.scheduled}
                            </span>
                          </p>
                          <div className="flex flex-wrap items-center gap-3">
                            <span className="text-[14px] text-slate-600">
                              Thời lượng: <b className="font-semibold text-slate-900">{a != null && b != null ? fmtDuration(b - a) : "—"}</b>
                            </span>
                            <PlainStatus status={r.status} />
                            {r.adjusted && <span title="Đã chỉnh sửa" className="text-[13px] font-medium text-slate-500">✎ Đã sửa</span>}
                          </div>
                        </div>

                        <div className="mt-3 grid grid-cols-[64px_1fr_64px] items-center gap-3">
                          <div>
                            <p className="text-[12px] text-slate-500">Vào</p>
                            <p className="text-[15px] font-semibold tabular-nums text-slate-900">{r.checkIn || "—"}</p>
                          </div>
                          <DayBar row={r} />
                          <div className="text-right">
                            <p className="text-[12px] text-slate-500">Ra</p>
                            <p className="text-[15px] font-semibold tabular-nums text-slate-900">
                              {r.checkOut || (r.status === "Missing-Checkout" ? "Chưa có" : "—")}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                          <p className="text-[14px] text-slate-700">
                            {r.lateMin > 0 && <span className="mr-4 font-medium text-slate-900">Đi trễ {r.lateMin} phút</span>}
                            {r.earlyMin > 0 && <span className="font-medium text-slate-900">Về sớm {r.earlyMin} phút</span>}
                            {!(r.lateMin > 0) && !(r.earlyMin > 0) && s != null && e != null && <span className="text-slate-500">Đúng khung giờ của ca</span>}
                          </p>
                          <div className="flex items-center gap-2">
                            {r.adjusted && (
                              <Button type="button" variant="ghost" size="sm" onClick={() => openHistory(r)}>
                                Lịch sử
                              </Button>
                            )}
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => openAdjust(r)}
                              disabled={r.locked}
                              title={r.locked ? "Kỳ lương đã chốt, không thể điều chỉnh" : undefined}
                            >
                              Điều chỉnh
                            </Button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Form điều chỉnh (US25) */}
      <Modal open={!!adjusting} title="Điều chỉnh chấm công" onClose={() => !saving && setAdjusting(null)}>
        {adjusting && (
          <div className="space-y-4 text-[14px]">
            <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-2">
              <div>
                <p className="text-[13px] text-slate-600">Nhân viên</p>
                <p className="font-medium text-slate-900">{adjusting.employeeName} ({adjusting.employeeId})</p>
              </div>
              <div>
                <p className="text-[13px] text-slate-600">Ca</p>
                <p className="font-medium text-slate-900">{adjusting.shiftName} • {adjusting.date} • {adjusting.scheduled}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Giờ vào">
                <input type="time" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} className={inputClass} />
              </Field>
              <Field label="Giờ ra">
                <input type="time" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} className={inputClass} />
              </Field>
            </div>

            <Field label="Lý do điều chỉnh (bắt buộc)">
              <textarea
                rows={3}
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
                placeholder="Ví dụ: nhân viên quên chấm công ra, đã xác nhận với quản lý ca"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-[14px] text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </Field>

            {formError && <p className="text-[13px] text-rose-700">{formError}</p>}

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" size="lg" onClick={() => setAdjusting(null)} disabled={saving}>
                Hủy
              </Button>
              <Button type="button" size="lg" onClick={handleSave} loading={saving}>
                {saving ? "Đang lưu…" : "Lưu"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Lịch sử điều chỉnh */}
      <Modal open={!!historyRow} title={`Lịch sử điều chỉnh - ${historyRow?.employeeName ?? ""} (${historyRow?.date ?? ""})`} onClose={() => setHistoryRow(null)}>
        {!history && <Loading text="Đang tải lịch sử..." />}
        {history && history.length === 0 && <p className="py-6 text-center text-[14px] text-slate-500">Chưa có lần điều chỉnh nào.</p>}
        {history && history.length > 0 && <Table columns={historyColumns} rows={history} />}
      </Modal>
    </>
  );
}