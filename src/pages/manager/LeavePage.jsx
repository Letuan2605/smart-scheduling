import { useCallback, useEffect, useState } from "react";
import { AlertCircle, Check, LoaderCircle, RefreshCw, X } from "lucide-react";
import { getLeaveRequests, updateLeaveStatus } from "../../services/leaveService";

const LABELS = {
  pending_approval: "Chờ duyệt",
  pending: "Chờ duyệt",
  approved: "Đã duyệt",
  replacement_confirmed: "Đã xác nhận người thay",
  rejected: "Bị từ chối",
  cancelled: "Đã hủy",
};

function statusOf(request) {
  const value = String(request.status ?? request.state ?? "pending_approval").toLowerCase().replace(/[\s-]+/g, "_");
  if (["pending", "pending_approval", "waiting", "waiting_approval"].includes(value)) return "pending_approval";
  if (["replacement_confirmed", "confirmed_replacement", "replacement_accepted"].includes(value)) return "replacement_confirmed";
  if (["approved", "accepted"].includes(value)) return "approved";
  if (["rejected", "declined"].includes(value)) return "rejected";
  if (["cancelled", "canceled", "withdrawn"].includes(value)) return "cancelled";
  return value;
}

function listFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.requests)) return payload.requests;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function shiftFor(request) {
  return request.shift ?? request.schedule_shift ?? request.work_shift ?? {
    date: request.shift_date ?? request.date,
    shift_name: request.shift_name,
    start_time: request.start_time,
    end_time: request.end_time,
    role_tag: request.role_tag,
  };
}

function dateText(value) {
  if (!value) return "Ngày chưa xác định";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

function timeText(value) {
  if (!value) return "--:--";
  const match = String(value).match(/(?:T|\s)?(\d{2}:\d{2})/);
  return match?.[1] ?? String(value);
}

function shiftText(value) {
  const shift = shiftFor(value);
  const name = shift.shift_name ?? shift.shiftName ?? "Ca làm việc";
  const start = timeText(shift.start_time ?? shift.startTime ?? shift.starts_at);
  const end = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at);
  const role = shift.role_tag ?? shift.roleTag ?? shift.role?.name;
  return `${dateText(shift.date ?? shift.shift_date)} · Ca ${name} · ${start}–${end}${role ? ` · ${role}` : ""}`;
}

function submittedAt(request) {
  const date = new Date(request.submitted_at ?? request.created_at ?? request.sent_at);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

function badgeClass(status) {
  if (status === "approved") return "bg-emerald-50 text-emerald-700";
  if (status === "replacement_confirmed") return "bg-violet-50 text-violet-700";
  if (["rejected", "cancelled"].includes(status)) return "bg-rose-50 text-rose-700";
  return "bg-amber-50 text-amber-800";
}

function getError(error) {
  return error?.response?.data?.message ?? error?.message ?? "Không thể xử lý yêu cầu nghỉ.";
}

export default function LeavePage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setRequests(listFrom(await getLeaveRequests()));
    } catch (loadError) {
      setError(getError(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleDecision = async (request, status) => {
    setBusyId(String(request.id));
    setError("");
    setNotice("");
    try {
      await updateLeaveStatus(request.id, status);
      await load();
      setNotice(status === "approved" ? "Đã duyệt đơn nghỉ. Nhân viên đã được thông báo." : "Đã từ chối đơn nghỉ. Nhân viên đã được thông báo.");
    } catch (decisionError) {
      setError(getError(decisionError));
    } finally {
      setBusyId("");
    }
  };

  const pendingCount = requests.filter((request) => statusOf(request) === "pending_approval").length;

  return (
    <div className="mx-auto max-w-[1450px] pt-1">
      <header className="mb-5 flex items-start justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight text-slate-900">Yêu cầu nghỉ</h1><p className="mt-1 text-sm text-slate-500">Xem và xử lý yêu cầu nghỉ đột xuất của nhân viên.</p></div>
        <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">{pendingCount} chờ duyệt</span>
      </header>

      {notice && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</p>}
      {error && <div role="alert" className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{error}</span><button type="button" onClick={load} className="inline-flex items-center gap-1 font-medium"><RefreshCw className="h-4 w-4" /> Thử lại</button></div>}

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-4 py-4 sm:px-5"><h2 className="font-semibold text-slate-900">Danh sách yêu cầu</h2></div>
        {loading ? <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500"><LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải...</div>
          : requests.length === 0 ? <div className="grid min-h-56 place-items-center px-5 text-center text-sm text-slate-500">Chưa có yêu cầu nghỉ nào.</div>
            : <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] uppercase tracking-wide text-slate-500"><tr><th className="px-5 py-3">Nhân viên</th><th className="px-5 py-3">Ca</th><th className="px-5 py-3">Lý do</th><th className="px-5 py-3">Thời gian gửi</th><th className="px-5 py-3">Trạng thái</th><th className="px-5 py-3">Thao tác</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {requests.map((request) => {
                      const status = statusOf(request);
                      return <tr key={request.id} className="align-top hover:bg-slate-50/60">
                        <td className="px-5 py-4"><span className="font-medium text-slate-800">{request.employee_name ?? request.employee?.name ?? request.staff?.name ?? "Nhân viên"}</span><span className="mt-1 block text-xs text-slate-500">{request.employee_email ?? request.employee?.email ?? ""}</span></td>
                        <td className="max-w-[300px] px-5 py-4 text-slate-700">{shiftText(request)}</td>
                        <td className="max-w-[260px] whitespace-pre-wrap px-5 py-4 text-slate-600">{request.reason ?? request.note ?? "—"}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">{submittedAt(request)}</td>
                        <td className="px-5 py-4"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${badgeClass(status)}`}>{LABELS[status] ?? request.status}</span></td>
                        <td className="px-5 py-4">{status === "pending_approval" ? <div className="flex gap-2"><button type="button" disabled={busyId === String(request.id)} onClick={() => handleDecision(request, "approved")} className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"><Check className="h-3.5 w-3.5" /> Duyệt</button><button type="button" disabled={busyId === String(request.id)} onClick={() => handleDecision(request, "rejected")} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"><X className="h-3.5 w-3.5" /> Từ chối</button></div> : <span className="text-xs text-slate-400">—</span>}</td>
                      </tr>;
                    })}
                  </tbody>
                </table>
              </div>
              <div className="space-y-3 p-3 md:hidden">
                {requests.map((request) => {
                  const status = statusOf(request);
                  return <article key={request.id} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-800">{request.employee_name ?? request.employee?.name ?? request.staff?.name ?? "Nhân viên"}</p><p className="mt-1 text-xs text-slate-500">{shiftText(request)}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-medium ${badgeClass(status)}`}>{LABELS[status] ?? request.status}</span></div>
                    <p className="mt-3 whitespace-pre-wrap text-sm text-slate-600">{request.reason ?? request.note ?? "—"}</p><p className="mt-2 text-[11px] text-slate-400">Gửi lúc {submittedAt(request)}</p>
                    {status === "pending_approval" && <div className="mt-3 flex gap-2"><button type="button" disabled={busyId === String(request.id)} onClick={() => handleDecision(request, "approved")} className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white">Duyệt</button><button type="button" disabled={busyId === String(request.id)} onClick={() => handleDecision(request, "rejected")} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Từ chối</button></div>}
                  </article>;
                })}
              </div>
            </>}
      </section>
    </div>
  );
}
