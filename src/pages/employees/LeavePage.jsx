import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  CalendarDays,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  Plus,
  RefreshCw,
  X,
} from "lucide-react";
import { getMySchedule } from "../../services/scheduleService";
import { cancelLeaveRequest, getLeaveRequests, submitLeave } from "../../services/leaveService";

const STATUS_LABELS = {
  pending_approval: "Chờ duyệt",
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  replacement_confirmed: "Đã xác nhận người thay",
  rejected: "Bị từ chối",
  cancelled: "Đã hủy",
};

function isoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function mondayOf(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function timeText(value) {
  if (!value) return "--:--";
  const match = String(value).match(/(?:T|\s)?(\d{2}:\d{2})/);
  if (match) return match[1];
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function localDateTime(date, time) {
  const value = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  const [hour = 0, minute = 0] = String(time ?? "00:00").slice(0, 5).split(":").map(Number);
  value.setHours(hour, minute, 0, 0);
  return value;
}

function normalizeShifts(payload) {
  const body = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  const schedule = body?.schedule && !Array.isArray(body.schedule) ? { ...body, ...body.schedule } : body;
  const published = schedule?.official_published ?? schedule?.is_official_published ?? schedule?.isOfficialPublished ?? schedule?.is_published;
  if (published === false || ["0", "false", "no"].includes(String(published).toLowerCase())) return [];
  const values = Array.isArray(schedule) ? schedule : schedule?.shifts ?? schedule?.events ?? schedule?.schedule_items ?? [];

  return values
    .filter((shift) => {
      const official = shift.is_official ?? shift.isOfficial;
      const type = String(shift.schedule_type ?? shift.type ?? "").toLowerCase();
      return official !== false
        && !["0", "false", "no"].includes(String(official).toLowerCase())
        && !["draft", "unofficial", "proposed", "pending"].includes(type);
    })
    .map((shift, index) => {
      const date = String(shift.date ?? shift.shift_date ?? shift.work_date ?? shift.start_at ?? shift.starts_at ?? "").slice(0, 10);
      const startTime = timeText(shift.start_time ?? shift.startTime ?? shift.starts_at ?? shift.start_at);
      const endTime = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at ?? shift.end_at);
      const role = shift.role_tag ?? shift.roleTag ?? shift.role?.name ?? shift.required_role?.name;
      const status = String(shift.status ?? shift.request_status ?? shift.leave_status ?? "").toLowerCase();
      return {
        id: shift.id ?? shift.schedule_shift_id ?? `${date}-${startTime}-${index}`,
        date,
        shiftName: shift.shift_name ?? shift.shiftName ?? shift.name ?? "Ca làm việc",
        startTime,
        endTime,
        roleTag: Array.isArray(role)
          ? role.map((item) => typeof item === "object" ? item.name ?? item.label : item).filter(Boolean).join(", ")
          : typeof role === "object"
            ? role?.name ?? role?.label ?? "Chưa xác định"
            : role ?? "Chưa xác định",
        status,
        startsAt: localDateTime(date, startTime),
      };
    })
    .filter((shift) => shift.date && shift.startsAt > new Date() && !/pending_(exchange|leave)|leave_pending|waiting/.test(shift.status))
    .sort((a, b) => a.startsAt - b.startsAt);
}

function listFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.requests)) return payload.requests;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  if (Array.isArray(payload?.data?.requests)) return payload.data.requests;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function statusOf(request) {
  const value = String(request.status ?? request.state ?? "pending_approval").toLowerCase().replace(/[\s-]+/g, "_");
  if (["pending", "pending_approval", "waiting", "waiting_approval", "pending_manager"].includes(value)) return "pending_approval";
  if (["approved", "accepted"].includes(value)) return "approved";
  if (["replacement_confirmed", "confirmed_replacement", "replacement_accepted"].includes(value)) return "replacement_confirmed";
  if (["rejected", "declined"].includes(value)) return "rejected";
  if (["cancelled", "canceled", "withdrawn"].includes(value)) return "cancelled";
  return value;
}

function statusClass(status) {
  if (status === "approved") return "bg-emerald-50 text-emerald-700";
  if (status === "replacement_confirmed") return "bg-violet-50 text-violet-700";
  if (status === "rejected" || status === "cancelled") return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-800";
}

function shiftForRequest(request) {
  return request.shift ?? request.schedule_shift ?? request.work_shift ?? {
    id: request.shift_id ?? request.shiftId,
    date: request.shift_date ?? request.date,
    shift_name: request.shift_name,
    start_time: request.start_time,
    end_time: request.end_time,
    role_tag: request.role_tag,
  };
}

function dateLabel(value) {
  if (!value) return "Ngày chưa xác định";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return `${date.toLocaleDateString("vi-VN", { weekday: "short" })}, ${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function shiftLabel(shift) {
  const date = shift.date ?? shift.shift_date ?? shift.work_date;
  const name = shift.shift_name ?? shift.shiftName ?? shift.name ?? "Ca làm việc";
  const start = timeText(shift.start_time ?? shift.startTime ?? shift.starts_at);
  const end = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at);
  const role = shift.role_tag ?? shift.roleTag ?? shift.role?.name;
  return `${dateLabel(date)} · Ca ${name} · ${start}–${end}${role ? ` · ${role}` : ""}`;
}

function submittedAt(request) {
  const value = request.submitted_at ?? request.created_at ?? request.sent_at;
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

function errorText(error) {
  return error?.response?.data?.message ?? error?.message ?? "Không thể thực hiện thao tác. Vui lòng thử lại.";
}

export default function LeavePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryShiftId = searchParams.get("shiftId");
  const [shifts, setShifts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [selectedShiftId, setSelectedShiftId] = useState(queryShiftId ?? "");
  const [reason, setReason] = useState("");
  const [formOpen, setFormOpen] = useState(Boolean(queryShiftId));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [formError, setFormError] = useState("");

  const selectedShift = shifts.find((shift) => String(shift.id) === String(selectedShiftId));
  const unavailableShiftIds = useMemo(() => new Set(requests
    .filter((request) => ["pending_approval", "approved", "replacement_confirmed"].includes(statusOf(request)))
    .map((request) => String(request.shift_id ?? request.shiftId ?? shiftForRequest(request).id))), [requests]);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    if (!silent) setLoadError("");
    try {
      const monday = mondayOf(new Date());
      const weekStarts = Array.from({ length: 5 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(date.getDate() + index * 7);
        return isoDate(date);
      });
      const [scheduleResponses, leaveResponse] = await Promise.all([
        Promise.all(weekStarts.map((weekStart) => getMySchedule({ week_start: weekStart, view: "official" }))),
        getLeaveRequests(),
      ]);
      const allShifts = scheduleResponses.flatMap(normalizeShifts);
      setShifts([...new Map(allShifts.map((shift) => [String(shift.id), shift])).values()]);
      setRequests(listFrom(leaveResponse));
      setLoadError("");
    } catch (error) {
      setLoadError(errorText(error));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  useEffect(() => {
    if (!queryShiftId) return;
    setSelectedShiftId(queryShiftId);
    setFormOpen(true);
  }, [queryShiftId]);

  useEffect(() => {
    const refresh = () => loadData({ silent: true });
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener("focus", refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refresh);
    };
  }, [loadData]);

  const openForm = () => {
    setSelectedShiftId(queryShiftId ?? "");
    setReason("");
    setFormError("");
    setFeedback(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    setFormOpen(false);
    setFormError("");
    setSearchParams({});
    if (!queryShiftId) setSelectedShiftId("");
  };

  const submitRequest = async (event) => {
    event.preventDefault();
    setFormError("");
    setFeedback(null);
    if (!selectedShift) {
      setFormError("Vui lòng chọn một ca Official sắp tới của bạn.");
      return;
    }
    if (selectedShift.startsAt <= new Date()) {
      setFormError("Không thể gửi yêu cầu cho ca đã bắt đầu hoặc đã kết thúc.");
      return;
    }
    if (unavailableShiftIds.has(String(selectedShift.id))) {
      setFormError("Ca này đã có yêu cầu nghỉ trước đó hoặc đang chờ xử lý.");
      return;
    }
    if (!reason.trim()) {
      setFormError("Vui lòng nhập lý do nghỉ.");
      return;
    }

    setSaving(true);
    try {
      await submitLeave({ shift_id: selectedShift.id, shift: selectedShift, reason: reason.trim() });
      await loadData();
      setFeedback({ type: "success", text: "Đã gửi yêu cầu nghỉ thành công. Trạng thái: Chờ duyệt." });
      setReason("");
      setSelectedShiftId("");
      setFormOpen(false);
      setSearchParams({});
    } catch (error) {
      setFormError(errorText(error));
    } finally {
      setSaving(false);
    }
  };

  const cancelRequest = async (request) => {
    setBusyId(String(request.id));
    setFeedback(null);
    try {
      await cancelLeaveRequest(request.id);
      await loadData();
      setFeedback({ type: "success", text: "Đã hủy yêu cầu nghỉ." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-[1400px] pt-1">
      <header className="mb-5 flex items-start justify-between gap-12">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Xin nghỉ</h1>
          <p className="mt-1 text-sm text-slate-500">Gửi yêu cầu nghỉ cho ca Official sắp tới và theo dõi trạng thái xử lý.</p>
        </div>
        <button type="button" onClick={openForm} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
          <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Yêu cầu nghỉ</span><span className="sm:hidden">Xin nghỉ</span>
        </button>
      </header>

      {feedback && <div role="status" className={`mb-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${feedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
        {feedback.type === "success" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}{feedback.text}
      </div>}

      {loadError && <div role="alert" className="mb-4 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
        <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{loadError}</span>
        <button type="button" onClick={loadData} className="inline-flex shrink-0 items-center gap-1 font-medium"><RefreshCw className="h-4 w-4" /> Thử lại</button>
      </div>}

      {loading ? (
        <section className="flex min-h-64 items-center justify-center gap-2 rounded-2xl bg-white text-sm text-slate-500 shadow-sm"><LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải yêu cầu nghỉ...</section>
      ) : (
        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4 sm:px-5">
            <div>
              <h2 className="font-semibold text-slate-900">Yêu cầu của tôi</h2>
              <p className="mt-1 text-xs text-slate-500">Theo dõi các yêu cầu nghỉ đột xuất đã gửi.</p>
            </div>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">{requests.length} yêu cầu</span>
          </div>

          {requests.length === 0 ? (
            <div className="grid min-h-64 place-items-center px-5 py-10 text-center">
              <div><CalendarDays className="mx-auto h-9 w-9 text-slate-300" /><p className="mt-3 font-medium text-slate-700">Bạn chưa gửi yêu cầu nghỉ nào.</p><p className="mt-1 text-sm text-slate-500">Bấm “Yêu cầu nghỉ” để chọn ca và nhập lý do.</p></div>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-500">
                    <tr><th className="px-5 py-3">Ca</th><th className="px-5 py-3">Lý do</th><th className="px-5 py-3">Thời gian gửi</th><th className="px-5 py-3">Trạng thái</th><th className="px-5 py-3">Thao tác</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((request) => {
                      const status = statusOf(request);
                      return <tr key={request.id} className="align-top hover:bg-slate-50/60">
                        <td className="max-w-[330px] px-5 py-4 font-medium text-slate-800">{shiftLabel(shiftForRequest(request))}</td>
                        <td className="max-w-[320px] whitespace-pre-wrap px-5 py-4 text-slate-600">{request.reason ?? request.note ?? "—"}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{submittedAt(request)}</td>
                        <td className="px-5 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${statusClass(status)}`}>{STATUS_LABELS[status] ?? request.status}</span></td>
                        <td className="px-5 py-4">{status === "pending_approval" ? <button type="button" disabled={busyId === String(request.id)} onClick={() => cancelRequest(request)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50">{busyId === String(request.id) ? "Đang hủy..." : "Hủy yêu cầu"}</button> : <span className="text-xs text-slate-400">—</span>}</td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 p-3 md:hidden">
                {requests.map((request) => {
                  const status = statusOf(request);
                  return <article key={request.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3"><p className="text-sm font-semibold leading-5 text-slate-800">{shiftLabel(shiftForRequest(request))}</p><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${statusClass(status)}`}>{STATUS_LABELS[status] ?? request.status}</span></div>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{request.reason ?? request.note ?? "—"}</p>
                    <p className="mt-2 text-[11px] text-slate-400">Gửi lúc {submittedAt(request)}</p>
                    {status === "pending_approval" && <button type="button" disabled={busyId === String(request.id)} onClick={() => cancelRequest(request)} className="mt-3 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">{busyId === String(request.id) ? "Đang hủy..." : "Hủy yêu cầu"}</button>}
                  </article>;
                })}
              </div>
            </>
          )}
        </section>
      )}

      {formOpen && <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !saving) closeForm(); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="leave-form-title" className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-5 shadow-2xl sm:max-w-xl sm:rounded-2xl sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div><h2 id="leave-form-title" className="text-lg font-semibold text-slate-900">Yêu cầu nghỉ đột xuất</h2><p className="mt-1 text-sm text-slate-500">Chọn ca Official chưa bắt đầu và cho Manager biết lý do.</p></div>
            <button type="button" onClick={closeForm} disabled={saving} aria-label="Đóng form" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 disabled:opacity-50"><X className="h-5 w-5" /></button>
          </div>

          {formError && <div role="alert" className="mb-4 flex gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />{formError}</div>}

          <form onSubmit={submitRequest} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Ca cần xin nghỉ <span className="text-red-500">*</span></span>
              <select required value={selectedShiftId} onChange={(event) => { setSelectedShiftId(event.target.value); setFormError(""); }} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                <option value="">Chọn ca Official chưa bắt đầu</option>
                {shifts.map((shift) => <option key={shift.id} value={shift.id} disabled={unavailableShiftIds.has(String(shift.id))}>
                  {dateLabel(shift.date)} · Ca {shift.shiftName} · {shift.startTime}–{shift.endTime} · {shift.roleTag}{unavailableShiftIds.has(String(shift.id)) ? " · Đã có yêu cầu nghỉ" : ""}
                </option>)}
              </select>
              {shifts.length === 0 && <span className="mt-1.5 block text-xs text-slate-500">Bạn không có ca Official sắp tới để gửi yêu cầu.</span>}
              {queryShiftId && !loading && !selectedShift && <span className="mt-1.5 block text-xs text-red-600">Ca được chọn đã bắt đầu, đã kết thúc hoặc không còn thuộc lịch Official của bạn.</span>}
            </label>

            {selectedShift && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
              <span className="font-medium text-slate-800">{dateLabel(selectedShift.date)} · Ca {selectedShift.shiftName}</span><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{selectedShift.startTime}–{selectedShift.endTime}</span><span>{selectedShift.roleTag}</span>
            </div>}
            {selectedShift && unavailableShiftIds.has(String(selectedShift.id)) && <p className="-mt-2 text-xs text-red-600">Ca này đã có yêu cầu nghỉ trước đó hoặc đang chờ xử lý.</p>}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Lý do nghỉ <span className="text-red-500">*</span></span>
              <textarea required value={reason} onChange={(event) => { setReason(event.target.value); setFormError(""); }} rows={4} placeholder="Nhập lý do xin nghỉ..." className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </label>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={closeForm} disabled={saving} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50">Hủy</button>
              <button type="submit" disabled={saving || !shifts.length || !selectedShift || !reason.trim() || unavailableShiftIds.has(String(selectedShiftId))} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">{saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />} Gửi yêu cầu</button>
            </div>
          </form>
        </section>
      </div>}
    </div>
  );
}
