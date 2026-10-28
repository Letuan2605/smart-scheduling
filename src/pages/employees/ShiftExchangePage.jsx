import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowLeftRight,
  Check,
  Clock3,
  LoaderCircle,
  RefreshCw,
  Send,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getMySchedule } from "../../services/scheduleService";
import {
  cancelExchangeRequest,
  getExchangeCandidates,
  getExchangeRequests,
  respondExchange,
  sendExchangeRequest,
} from "../../services/shiftExchangeService";

const STATUS_LABELS = {
  pending_employee: "Chờ đồng nghiệp",
  pending_manager: "Chờ Manager duyệt",
  approved: "Đã duyệt",
  rejected: "Bị từ chối",
  declined: "Đồng nghiệp từ chối",
  cancelled: "Đã hủy",
  expired: "Hết hạn",
};

function localIsoDate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function mondayOf(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function dateTime(date, time) {
  const [hour = 0, minute = 0] = String(time ?? "00:00").slice(0, 5).split(":").map(Number);
  const value = new Date(`${String(date).slice(0, 10)}T00:00:00`);
  value.setHours(hour, minute, 0, 0);
  return value;
}

function timeText(value) {
  if (!value) return "--:--";
  const match = String(value).match(/(?:T|\s)?(\d{2}:\d{2})/);
  if (match) return match[1];
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function officialShifts(payload) {
  const body = payload?.data && !Array.isArray(payload.data) ? payload.data : payload;
  const schedule = body?.schedule && !Array.isArray(body.schedule) ? { ...body, ...body.schedule } : body;
  const published = schedule?.official_published ?? schedule?.is_official_published ?? schedule?.isOfficialPublished ?? schedule?.is_published;
  if (published === false || ["0", "false", "no"].includes(String(published).toLowerCase())) return [];
  const values = Array.isArray(schedule) ? schedule : schedule?.shifts ?? schedule?.events ?? schedule?.schedule_items ?? [];
  return values
    .filter((shift) => {
      const official = shift.is_official ?? shift.isOfficial;
      const type = String(shift.schedule_type ?? shift.type ?? "").toLowerCase();
      return official !== false && !["0", "false", "draft", "unofficial", "proposed"].includes(String(official).toLowerCase())
        && !["draft", "unofficial", "proposed", "pending"].includes(type);
    })
    .map((shift, index) => {
      const date = String(shift.date ?? shift.shift_date ?? shift.work_date ?? shift.start_at ?? shift.starts_at ?? shift.start_time ?? "").slice(0, 10);
      const startTime = timeText(shift.start_time ?? shift.startTime ?? shift.starts_at ?? shift.start_at);
      const endTime = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at ?? shift.end_at);
      const status = String(shift.status ?? shift.request_status ?? "").toLowerCase();
      const start = dateTime(date, startTime);
      const rawRole = shift.role_tag ?? shift.roleTag ?? shift.role?.name ?? shift.required_role?.name ?? "Chưa xác định";
      const roleTag = Array.isArray(rawRole)
        ? rawRole.map((role) => typeof role === "object" ? role.name ?? role.label : role).filter(Boolean).join(", ")
        : typeof rawRole === "object"
          ? rawRole.name ?? rawRole.label ?? "Chưa xác định"
          : rawRole;
      return {
        id: shift.id ?? shift.schedule_shift_id ?? `${date}-${startTime}-${index}`,
        date,
        shiftName: shift.shift_name ?? shift.shiftName ?? shift.name ?? "Ca làm việc",
        startTime,
        endTime,
        roleTag,
        startDateTime: start,
        status,
      };
    })
    .filter((shift) => shift.date && shift.startDateTime > new Date() && !/pending_(exchange|leave)|waiting/.test(shift.status))
    .sort((a, b) => a.startDateTime - b.startDateTime);
}

function unwrapArray(value) {
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  if (Array.isArray(value?.items)) return value.items;
  if (Array.isArray(value?.candidates)) return value.candidates;
  if (Array.isArray(value?.requests)) return value.requests;
  return [];
}

function requestStatus(request) {
  const value = String(request.status ?? request.state ?? "pending_employee").toLowerCase().replace(/[\s-]+/g, "_");
  if (["pending_employee", "pending_recipient", "waiting_employee", "pending_response", "waiting_for_colleague"].includes(value)) return "pending_employee";
  if (["pending_manager", "waiting_manager", "manager_pending"].includes(value)) return "pending_manager";
  if (["approved", "accepted", "manager_approved"].includes(value)) return "approved";
  if (["rejected", "manager_rejected"].includes(value)) return "rejected";
  if (["declined", "employee_declined", "recipient_rejected"].includes(value)) return "declined";
  if (["cancelled", "canceled", "withdrawn"].includes(value)) return "cancelled";
  if (["expired", "timeout"].includes(value)) return "expired";
  return value;
}

function statusClasses(status) {
  if (status === "approved") return "bg-emerald-50 text-emerald-700";
  if (["rejected", "declined", "cancelled", "expired"].includes(status)) return "bg-rose-50 text-rose-700";
  if (status === "pending_manager") return "bg-blue-50 text-blue-700";
  return "bg-amber-50 text-amber-700";
}

function shiftFromRequest(request) {
  return request.shift ?? request.my_shift ?? request.sender_shift ?? request.schedule_shift ?? {};
}

function formatDate(value, includeWeekday = false) {
  if (!value) return "Ngày chưa xác định";
  const [year, month, day] = String(value).slice(0, 10).split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return `${includeWeekday ? `${date.toLocaleDateString("vi-VN", { weekday: "short" })} · ` : ""}${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function displayShift(shift) {
  const date = shift.date ?? shift.shift_date ?? shift.work_date;
  const start = timeText(shift.start_time ?? shift.startTime ?? shift.starts_at);
  const end = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at);
  const role = shift.role_tag ?? shift.roleTag ?? shift.role?.name;
  const name = shift.shift_name ?? shift.shiftName ?? shift.name;
  return {
    title: `${name ? `Ca ${name}` : "Ca làm việc"} (${start}–${end})`,
    subtitle: `${formatDate(date)}${role ? ` · ${role}` : ""}`,
  };
}

function errorText(error) {
  return error?.response?.data?.message ?? error?.message ?? "Không thể thực hiện thao tác. Vui lòng thử lại.";
}

function normalizeRole(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function isCandidateEligible(candidate, shift) {
  const eligible = candidate.eligible ?? candidate.is_eligible ?? candidate.isEligible;
  const status = String(candidate.status ?? "").toLowerCase();
  const active = candidate.active ?? candidate.is_active ?? candidate.isActive ?? (status ? status === "active" : undefined);
  const role = candidate.role_tag ?? candidate.roleTag ?? candidate.role?.name;
  const requiredRole = shift?.roleTag ?? shift?.role_tag;
  const hasWrongRole = role && requiredRole && normalizeRole(role) !== normalizeRole(requiredRole);
  const disabledValue = (value) => value === false || ["false", "0", "no", "inactive"].includes(String(value).toLowerCase());
  return !disabledValue(eligible) && !disabledValue(active) && !hasWrongRole;
}

function sentAt(request) {
  const raw = request.sent_at ?? request.created_at ?? request.createdAt;
  if (!raw) return "—";
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? String(raw) : date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

function StatusBadge({ request }) {
  const status = requestStatus(request);
  return <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClasses(status)}`}>{STATUS_LABELS[status] ?? request.status}</span>;
}

function EmptyState({ children }) {
  return <div className="rounded-xl border border-dashed border-slate-200 px-4 py-10 text-center text-sm text-slate-500">{children}</div>;
}

export default function ShiftExchangePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("tab") === "requests" ? "requests" : "send");
  const [shifts, setShifts] = useState([]);
  const [selectedShiftId, setSelectedShiftId] = useState(searchParams.get("shiftId") ?? "");
  const [candidates, setCandidates] = useState([]);
  const [candidateId, setCandidateId] = useState("");
  const [note, setNote] = useState("");
  const [requests, setRequests] = useState({ sent: [], received: [] });
  const [loading, setLoading] = useState(true);
  const [loadingCandidates, setLoadingCandidates] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [sending, setSending] = useState(false);
  const [declineId, setDeclineId] = useState("");
  const [declineReason, setDeclineReason] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [loadError, setLoadError] = useState("");

  const selectedShift = shifts.find((shift) => String(shift.id) === String(selectedShiftId));
  const eligibleCandidates = candidates.filter((candidate) => isCandidateEligible(candidate, selectedShift));
  const ineligibleCandidates = candidates.filter((candidate) => !eligibleCandidates.includes(candidate));
  const queryShiftId = searchParams.get("shiftId");

  const loadRequests = useCallback(async () => {
    const response = await getExchangeRequests();
    const body = response?.data && !Array.isArray(response.data) ? response.data : response;
    const rows = unwrapArray(body);
    const email = user?.email;
    setRequests({
      sent: unwrapArray(body?.sent ?? body?.outgoing ?? body?.sent_requests ?? body?.data?.sent)
        .concat(rows.length && !body?.sent && !body?.outgoing && !body?.sent_requests ? rows.filter((request) => String(request.sender_id ?? request.sender?.id ?? "") === String(user?.id ?? "") || (email && (request.sender_email ?? request.sender?.email) === email)) : []),
      received: unwrapArray(body?.received ?? body?.incoming ?? body?.received_requests ?? body?.data?.received)
        .concat(rows.length && !body?.received && !body?.incoming && !body?.received_requests ? rows.filter((request) => String(request.recipient_id ?? request.recipient?.id ?? request.receiver?.id ?? "") === String(user?.id ?? "") || (email && (request.recipient_email ?? request.recipient?.email ?? request.receiver?.email) === email)) : []),
    });
  }, [user]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const monday = mondayOf(new Date());
        const weeks = Array.from({ length: 5 }, (_, index) => {
          const date = new Date(monday);
          date.setDate(date.getDate() + index * 7);
          return localIsoDate(date);
        });
        const schedules = await Promise.all(weeks.map((weekStart) => getMySchedule({ week_start: weekStart, view: "official" })));
        if (!alive) return;
        const upcoming = schedules.flatMap(officialShifts);
        const uniqueShifts = [...new Map(upcoming.map((shift) => [String(shift.id), shift])).values()];
        setShifts(uniqueShifts);
        if (queryShiftId && uniqueShifts.some((shift) => String(shift.id) === queryShiftId)) setSelectedShiftId(queryShiftId);
        await loadRequests();
      } catch (error) {
        if (alive) setLoadError(errorText(error));
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [loadRequests, queryShiftId]);

  useEffect(() => {
    const refreshRequests = () => loadRequests().catch((error) => setLoadError(errorText(error)));
    const timer = window.setInterval(refreshRequests, 30000);
    window.addEventListener("focus", refreshRequests);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshRequests);
    };
  }, [loadRequests]);

  useEffect(() => {
    let alive = true;
    if (!selectedShift) {
      setCandidates([]);
      setCandidateId("");
      return undefined;
    }
    setLoadingCandidates(true);
    setCandidates([]);
    setCandidateId("");
    getExchangeCandidates(selectedShift)
      .then((response) => {
        if (!alive) return;
        const list = unwrapArray(response?.data ?? response);
        setCandidates(list);
      })
      .catch((error) => {
        if (alive) setFeedback({ type: "error", text: errorText(error) });
      })
      .finally(() => { if (alive) setLoadingCandidates(false); });
    return () => { alive = false; };
  }, [selectedShift]);

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setFeedback(null);
    if (nextTab === "requests") setSearchParams({ tab: "requests" });
    else if (selectedShiftId) setSearchParams({ shiftId: selectedShiftId });
    else setSearchParams({});
  };

  const chosenCandidate = useMemo(
    () => candidates.find((candidate) => String(candidate.id) === String(candidateId)),
    [candidateId, candidates],
  );

  const submitRequest = async (event) => {
    event.preventDefault();
    if (!selectedShift || !candidateId) {
      setFeedback({ type: "error", text: "Vui lòng chọn ca và đồng nghiệp nhận ca." });
      return;
    }
    setSending(true);
    setFeedback(null);
    try {
      await sendExchangeRequest({
        shift: selectedShift,
        shift_id: selectedShift.id,
        recipient_id: candidateId,
        note: note.trim(),
      });
      await loadRequests();
      setNote("");
      setFeedback({ type: "success", text: "Đã gửi yêu cầu đổi ca. Trạng thái: Chờ đồng nghiệp." });
      setTab("requests");
      setSearchParams({ tab: "requests" });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setSending(false);
    }
  };

  const handleResponse = async (request, action) => {
    setBusyId(String(request.id));
    setFeedback(null);
    try {
      await respondExchange(request.id, { action, reason: action === "decline" ? declineReason.trim() : "" });
      await loadRequests();
      setDeclineId("");
      setDeclineReason("");
      setFeedback({ type: "success", text: action === "accept" ? "Đã chấp nhận. Yêu cầu đang chờ Manager duyệt." : "Đã từ chối yêu cầu đổi ca." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  };

  const handleCancel = async (request) => {
    setBusyId(String(request.id));
    setFeedback(null);
    try {
      await cancelExchangeRequest(request.id);
      await loadRequests();
      setFeedback({ type: "success", text: "Đã hủy yêu cầu đổi ca." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  };

  const chooseShift = (value) => {
    setSelectedShiftId(value);
    setFeedback(null);
    if (value) setSearchParams({ shiftId: value });
    else setSearchParams({});
  };

  const countReceived = requests.received.filter((request) => requestStatus(request) === "pending_employee").length;

  return (
    <div className="mx-auto max-w-[1450px] pt-1">
      <header className="mb-5 flex items-start justify-between gap-12">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Đổi ca của tôi</h1>
          <p className="mt-1 text-sm text-slate-500">Gửi yêu cầu đổi ca với đồng nghiệp cho ca đã công bố. Lịch chính thức chỉ thay đổi khi Manager phê duyệt.</p>
        </div>
        <span className="hidden rounded-full bg-blue-50 p-2.5 text-blue-700 sm:inline-flex"><ArrowLeftRight className="h-5 w-5" /></span>
      </header>

      {feedback && (
        <div role="status" className={`mb-4 flex items-start gap-2 rounded-xl border px-4 py-3 text-sm ${feedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-red-200 bg-red-50 text-red-700"}`}>
          {feedback.type === "success" ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {loadError && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0" />{loadError}</span>
          <button type="button" onClick={() => window.location.reload()} className="inline-flex shrink-0 items-center gap-1 font-medium"><RefreshCw className="h-4 w-4" /> Thử lại</button>
        </div>
      )}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Các yêu cầu đổi ca">
        <button type="button" role="tab" aria-selected={tab === "send"} onClick={() => selectTab("send")} className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${tab === "send" ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
          Gửi yêu cầu
        </button>
        <button type="button" role="tab" aria-selected={tab === "requests"} onClick={() => selectTab("requests")} className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${tab === "requests" ? "bg-blue-600 text-white" : "bg-white text-slate-600 hover:bg-slate-100"}`}>
          Yêu cầu đã gửi / nhận
          {countReceived > 0 && <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${tab === "requests" ? "bg-white/20 text-white" : "bg-amber-100 text-amber-800"}`}>{countReceived}</span>}
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-56 items-center justify-center gap-2 rounded-2xl bg-white text-sm text-slate-500 shadow-sm"><LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải yêu cầu đổi ca...</div>
      ) : tab === "send" ? (
        <section className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-slate-900">Gửi yêu cầu đổi ca</h2>
            <p className="mt-1 text-xs text-slate-500">Chỉ chọn được ca Official sắp diễn ra của bạn.</p>
          </div>
          <form onSubmit={submitRequest} className="space-y-4">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Ca của tôi muốn đổi <span className="text-red-500">*</span></span>
              <select value={selectedShiftId} onChange={(event) => chooseShift(event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100">
                <option value="">Chọn ca đã công bố</option>
                {shifts.map((shift) => <option key={shift.id} value={shift.id}>{formatDate(shift.date)} · Ca {shift.shiftName} · {shift.startTime}–{shift.endTime} · {shift.roleTag}</option>)}
              </select>
            </label>

            {selectedShift && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg bg-slate-50 px-3 py-2.5 text-xs text-slate-600">
                <span className="font-medium text-slate-800">{formatDate(selectedShift.date, true)} · Ca {selectedShift.shiftName}</span>
                <span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" />{selectedShift.startTime}–{selectedShift.endTime}</span>
                <span>Role_Tag: {selectedShift.roleTag}</span>
              </div>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Đồng nghiệp nhận ca <span className="text-red-500">*</span></span>
              <select value={candidateId} onChange={(event) => setCandidateId(event.target.value)} disabled={!selectedShift || loadingCandidates} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50">
                <option value="">{loadingCandidates ? "Đang kiểm tra điều kiện..." : "Chọn đồng nghiệp"}</option>
                {eligibleCandidates.map((candidate) => <option key={candidate.id} value={candidate.id}>{candidate.name} · {candidate.role_tag ?? candidate.roleTag}</option>)}
                {ineligibleCandidates.length > 0 && (
                  <optgroup label="Không đủ điều kiện">
                    {ineligibleCandidates.map((candidate) => <option key={candidate.id} value={candidate.id} disabled>{candidate.name} · {candidate.reason ?? "Không đủ điều kiện"}</option>)}
                  </optgroup>
                )}
              </select>
              {chosenCandidate && !isCandidateEligible(chosenCandidate, selectedShift) && (
                <span className="mt-1 block text-xs text-red-600">{chosenCandidate.reason ?? "Đồng nghiệp không đủ điều kiện nhận ca."}</span>
              )}
              {!selectedShift && <span className="mt-1 block text-xs text-slate-400">Chọn ca trước để tải danh sách đồng nghiệp phù hợp.</span>}
              {shifts.length === 0 && <span className="mt-1 block text-xs text-amber-700">Bạn chưa có ca Official sắp tới để gửi yêu cầu đổi ca.</span>}
              {selectedShift && !loadingCandidates && !eligibleCandidates.length && <span className="mt-1 block text-xs text-amber-700">Chưa có đồng nghiệp đủ điều kiện cho ca này.</span>}
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-slate-700">Lời nhắn <span className="font-normal text-slate-400">(tùy chọn)</span></span>
              <textarea value={note} onChange={(event) => setNote(event.target.value.slice(0, 200))} rows={3} maxLength={200} placeholder="Nhập lời nhắn cho đồng nghiệp..." className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
              <span className="mt-1 block text-right text-[11px] text-slate-400">{note.length}/200 ký tự</span>
            </label>

            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
              <button type="button" onClick={() => { setSelectedShiftId(""); setCandidateId(""); setNote(""); setSearchParams({}); }} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Hủy</button>
              <button type="submit" disabled={sending || !selectedShift || !candidateId || !chosenCandidate || !isCandidateEligible(chosenCandidate, selectedShift)} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                {sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Gửi yêu cầu đổi ca
              </button>
            </div>
          </form>
        </section>
      ) : (
        <div className="space-y-5">
          <RequestTable
            title="Yêu cầu đã gửi"
            empty="Bạn chưa gửi yêu cầu đổi ca nào."
            requests={requests.sent}
            busyId={busyId}
            onCancel={handleCancel}
          />
          <RequestTable
            title="Yêu cầu gửi đến tôi"
            empty="Bạn chưa nhận được yêu cầu đổi ca nào."
            requests={requests.received}
            busyId={busyId}
            onAccept={(request) => handleResponse(request, "accept")}
            onDeclineStart={(request) => { setDeclineId(String(request.id)); setDeclineReason(""); setFeedback(null); }}
            declineId={declineId}
            declineReason={declineReason}
            onDeclineReason={setDeclineReason}
            onDecline={(request) => handleResponse(request, "decline")}
          />
        </div>
      )}
    </div>
  );
}

function RequestTable({
  title,
  empty,
  requests,
  busyId,
  onCancel,
  onAccept,
  onDeclineStart,
  onDeclineReason,
  declineId,
  declineReason,
  onDecline,
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-4 py-3.5 sm:px-5">
        <h2 className="font-semibold text-slate-900">{title}</h2>
      </div>
      {requests.length === 0 ? <div className="p-4"><EmptyState>{empty}</EmptyState></div> : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-[10px] uppercase tracking-wide text-slate-500">
                <tr><th className="px-4 py-3">{title === "Yêu cầu đã gửi" ? "Ca của tôi" : "Người gửi"}</th><th className="px-4 py-3">{title === "Yêu cầu đã gửi" ? "Người nhận" : "Ca của người gửi"}</th><th className="px-4 py-3">Lời nhắn</th><th className="px-4 py-3">Thời gian gửi</th><th className="px-4 py-3">Trạng thái</th><th className="px-4 py-3">Thao tác</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {requests.map((request) => {
                  const shift = shiftFromRequest(request);
                  const display = displayShift(shift);
                  const status = requestStatus(request);
                  const sending = title === "Yêu cầu đã gửi";
                  const name = sending
                    ? request.recipient_name ?? request.receiver?.name ?? request.recipient?.name ?? "Đồng nghiệp"
                    : request.sender_name ?? request.sender?.name ?? request.requester?.name ?? "Đồng nghiệp";
                  const canCancel = sending && ["pending_employee", "pending_manager"].includes(status);
                  const canRespond = !sending && status === "pending_employee";
                  const isDeclining = String(declineId) === String(request.id);
                  return (
                    <tr key={request.id} className="align-top hover:bg-slate-50/70">
                      <td className="px-4 py-3.5"><span className="block font-medium text-slate-800">{sending ? display.title : name}</span><span className="mt-1 block text-[11px] text-slate-500">{sending ? display.subtitle : `${display.title} · ${display.subtitle}`}</span></td>
                      <td className="px-4 py-3.5 text-slate-700">{sending ? name : <><span className="block font-medium text-slate-800">{display.title}</span><span className="mt-1 block text-[11px] text-slate-500">{display.subtitle}</span></>}</td>
                      <td className="max-w-52 px-4 py-3.5 text-slate-600">{request.note ?? request.message ?? "—"}{request.response_reason && <span className="mt-1 block text-[11px] text-slate-400">Lý do: {request.response_reason}</span>}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">{sentAt(request)}</td>
                      <td className="px-4 py-3.5"><StatusBadge request={request} /></td>
                      <td className="px-4 py-3.5">
                        <div className="flex min-w-36 flex-wrap items-center gap-1.5">
                          {canCancel && <button type="button" disabled={busyId === String(request.id)} onClick={() => onCancel(request)} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50">{busyId === String(request.id) ? "Đang xử lý" : "Hủy"}</button>}
                          {canRespond && !isDeclining && <>
                            <button type="button" disabled={busyId === String(request.id)} onClick={() => onAccept(request)} className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-blue-700 disabled:opacity-50"><Check className="h-3 w-3" /> Chấp nhận</button>
                            <button type="button" onClick={() => onDeclineStart(request)} className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100"><X className="h-3 w-3" /> Từ chối</button>
                          </>}
                          {!canCancel && !canRespond && <span className="text-[11px] text-slate-400">—</span>}
                          {isDeclining && <div className="w-60 space-y-2">
                            <textarea value={declineReason} onChange={(event) => onDeclineReason(event.target.value.slice(0, 200))} rows={2} maxLength={200} placeholder="Lý do từ chối (tùy chọn)" className="w-full rounded-md border border-slate-200 px-2.5 py-2 text-xs outline-none focus:border-blue-400" />
                            <div className="flex gap-1.5">
                              <button type="button" disabled={busyId === String(request.id)} onClick={() => onDecline(request)} className="rounded-md bg-rose-600 px-2.5 py-1.5 text-[11px] font-medium text-white hover:bg-rose-700">Xác nhận từ chối</button>
                              <button type="button" onClick={() => onDeclineStart({ id: "" })} className="rounded-md border border-slate-200 px-2.5 py-1.5 text-[11px] text-slate-600">Hủy</button>
                            </div>
                          </div>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 p-3 md:hidden">
            {requests.map((request) => {
              const shift = shiftFromRequest(request);
              const display = displayShift(shift);
              const status = requestStatus(request);
              const sending = title === "Yêu cầu đã gửi";
              const name = sending
                ? request.recipient_name ?? request.receiver?.name ?? request.recipient?.name ?? "Đồng nghiệp"
                : request.sender_name ?? request.sender?.name ?? request.requester?.name ?? "Đồng nghiệp";
              const canCancel = sending && ["pending_employee", "pending_manager"].includes(status);
              const canRespond = !sending && status === "pending_employee";
              const isDeclining = String(declineId) === String(request.id);
              return (
                <article key={request.id} className="rounded-xl border border-slate-100 p-3.5">
                  <div className="flex items-start justify-between gap-3"><div><p className="text-sm font-semibold text-slate-800">{sending ? display.title : name}</p><p className="mt-1 text-xs text-slate-500">{sending ? `${name} · ` : `${display.title} · `}{display.subtitle}</p></div><StatusBadge request={request} /></div>
                  {request.note && <p className="mt-3 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">“{request.note}”</p>}
                  <p className="mt-2 text-[11px] text-slate-400">Gửi lúc {sentAt(request)}</p>
                  {request.response_reason && <p className="mt-1 text-xs text-slate-500">Lý do phản hồi: {request.response_reason}</p>}
                  {canCancel && <button type="button" disabled={busyId === String(request.id)} onClick={() => onCancel(request)} className="mt-3 rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Hủy yêu cầu</button>}
                  {canRespond && !isDeclining && <div className="mt-3 flex gap-2"><button type="button" disabled={busyId === String(request.id)} onClick={() => onAccept(request)} className="flex-1 rounded-md bg-blue-600 px-3 py-2 text-xs font-semibold text-white">Chấp nhận</button><button type="button" onClick={() => onDeclineStart(request)} className="rounded-md border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700">Từ chối</button></div>}
                  {isDeclining && <div className="mt-3 space-y-2"><textarea value={declineReason} onChange={(event) => onDeclineReason(event.target.value.slice(0, 200))} rows={2} placeholder="Lý do (tùy chọn)" className="w-full rounded-md border border-slate-200 p-2 text-xs" /><div className="flex gap-2"><button type="button" onClick={() => onDecline(request)} className="rounded-md bg-rose-600 px-3 py-2 text-xs font-medium text-white">Xác nhận từ chối</button><button type="button" onClick={() => onDeclineStart({ id: "" })} className="rounded-md border border-slate-200 px-3 py-2 text-xs">Hủy</button></div></div>}
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
