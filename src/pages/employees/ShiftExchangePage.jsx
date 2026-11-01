/**
 * File: src/pages/employees/ShiftExchangePage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Đổi ca làm việc giữa nhân viên (US15, US16, US17)
 * Thiết kế chuẩn 2026: Swiss Minimalism & Soft Neo-Ambient
 * - PageHeader độc lập (Breadcrumb, Icon, Tiêu đề, Badge AI, Mô tả, Actions)
 * - StatStrip 4 thẻ KPI chỉ số thực tế
 * - Bộ lọc StatusTabs & Tìm kiếm SearchInput
 * - Bố cục 2 cột: Cột trái thẻ yêu cầu đổi ca, Cột phải form tạo yêu cầu & quy định
 * - Modal xác nhận từ chối kèm lý do và Modal xác nhận hủy
 */

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  LoaderCircle,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getMySchedule } from "../../services/scheduleService.js";
import {
  cancelExchangeRequest,
  getExchangeCandidates,
  getExchangeRequests,
  respondExchange,
  sendExchangeRequest,
  subscribeShiftExchange,
} from "../../services/shiftExchangeService.js";
import { PageHeader, PageCard, SearchInput } from "../../components/PageKit.jsx";
import { StatusTabs } from "../../components/PageKit";
import { Table } from "../../components/TableKit";
import { Button } from "../../components/FormKit";
import { Modal } from "../../components/FormKit";
import { Avatar, StatusBadge } from "../../components/TableKit.jsx";
import { getShiftColors } from "../../lib/shiftColors.js";
import STAFF_LAYOUT from "../../lib/layoutTokens.js";
import { getNow } from "../../lib/dateUtils.js";


const STATUS_LABELS = {
  pending_peer: "Chờ đồng nghiệp",
  pending_employee: "Chờ đồng nghiệp",
  pending_manager: "Chờ Quản lý duyệt",
  approved: "Đã duyệt",
  rejected: "Bị từ chối",
  declined: "Đồng nghiệp từ chối",
  cancelled: "Đã hủy",
  expired: "Hết hạn",
};

const STATUS_TONES = {
  pending_peer: "warning",
  pending_employee: "warning",
  pending_manager: "info",
  approved: "success",
  rejected: "error",
  declined: "error",
  cancelled: "neutral",
  expired: "neutral",
};

const REASON_SHORTCUTS = [
  "Việc học / Thi cử",
  "Đau ốm / Sức khỏe",
  "Việc đột xuất gia đình",
  "Trùng lịch cá nhân",
];

function stripAccents(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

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
    .filter((shift) => shift.date && shift.startDateTime > getNow() && !/pending_(exchange|leave)|waiting/.test(shift.status))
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
  const value = String(request.status ?? request.state ?? "pending_peer").toLowerCase().replace(/[\s-]+/g, "_");
  if (["pending_employee", "pending_peer", "pending_recipient", "waiting_employee", "pending_response", "waiting_for_colleague"].includes(value)) return "pending_employee";
  if (["pending_manager", "waiting_manager", "manager_pending"].includes(value)) return "pending_manager";
  if (["approved", "accepted", "manager_approved"].includes(value)) return "approved";
  if (["rejected", "manager_rejected"].includes(value)) return "rejected";
  if (["declined", "employee_declined", "recipient_rejected"].includes(value)) return "declined";
  if (["cancelled", "canceled", "withdrawn"].includes(value)) return "cancelled";
  if (["expired", "timeout"].includes(value)) return "expired";
  return value;
}

function shiftFromRequest(request) {
  return request.shift ?? request.my_shift ?? request.sender_shift ?? request.requesterShift ?? request.schedule_shift ?? {};
}

function formatDate(value, includeWeekday = false) {
  if (!value) return "Ngày chưa xác định";
  const str = String(value).trim();
  if (/^(Thứ|Chủ|CN|T\d)/i.test(str)) {
    return str;
  }
  let dateObj;
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    const [year, month, day] = str.slice(0, 10).split("-").map(Number);
    dateObj = new Date(year, month - 1, day);
  } else if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(str)) {
    const [day, month, year] = str.slice(0, 10).split("/").map(Number);
    dateObj = new Date(year, month - 1, day);
  } else {
    dateObj = new Date(str);
  }
  if (!dateObj || Number.isNaN(dateObj.getTime())) return str;
  const d = String(dateObj.getDate()).padStart(2, "0");
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const y = dateObj.getFullYear();
  const weekdayStr = includeWeekday
    ? `${dateObj.toLocaleDateString("vi-VN", { weekday: "short" })}, `
    : "";
  return `${weekdayStr}${d}/${m}/${y}`;
}

function formatShiftName(name) {
  if (!name) return "Ca làm việc";
  const trimmed = String(name).trim();
  if (/^ca\s+/i.test(trimmed)) return trimmed;
  return `Ca ${trimmed}`;
}

function shiftTimeRange(shift) {
  if (!shift) return "--:-- – --:--";
  if (shift.time && String(shift.time).includes("-")) {
    return String(shift.time).replace("-", "–");
  }
  const start = timeText(shift.startTime ?? shift.start_time ?? shift.starts_at);
  const end = timeText(shift.end_time ?? shift.endTime ?? shift.ends_at);
  return `${start} – ${end}`;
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
  const active = candidate.active ?? candidate.is_active ?? candidate.isActive ?? (status ? status === "active" || status === "đang làm việc" : undefined);
  const roles = candidate.roles || [candidate.role_tag ?? candidate.roleTag ?? candidate.role?.name ?? candidate.role].filter(Boolean);
  const requiredRole = shift?.roleTag ?? shift?.role_tag ?? shift?.role;
  const hasMatchingRole = !requiredRole || roles.some((r) => normalizeRole(r) === normalizeRole(requiredRole));
  const disabledValue = (value) => value === false || ["false", "0", "no", "inactive", "nghỉ việc"].includes(String(value).toLowerCase());
  return !disabledValue(eligible) && !disabledValue(active) && hasMatchingRole;
}

function sentAt(request) {
  const raw = request.sent_at ?? request.created_at ?? request.createdAt;
  if (!raw) return "—";
  const date = new Date(raw);
  return Number.isNaN(date.getTime()) ? String(raw) : date.toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" });
}

export default function ShiftExchangePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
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

  // Modals
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(() => Boolean(searchParams.get("shiftId")));
  const [declineTarget, setDeclineTarget] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [detailRequest, setDetailRequest] = useState(null);

  const [feedback, setFeedback] = useState(null);
  const [loadError, setLoadError] = useState("");

  const selectedShift = shifts.find((shift) => String(shift.id) === String(selectedShiftId));
  const eligibleCandidates = candidates.filter((candidate) => isCandidateEligible(candidate, selectedShift));
  const queryShiftId = searchParams.get("shiftId");

  const chosenCandidate = useMemo(
    () => candidates.find((candidate) => String(candidate.id) === String(candidateId)),
    [candidateId, candidates],
  );


  const loadRequests = useCallback(async () => {
    const response = await getExchangeRequests();
    const body = response?.data && !Array.isArray(response.data) ? response.data : response;
    const rows = unwrapArray(body);
    const email = user?.email;
    const uid = user?.employeeId || user?.id;

    setRequests({
      sent: unwrapArray(body?.sent ?? body?.outgoing ?? body?.sent_requests ?? body?.data?.sent)
        .concat(rows.length && !body?.sent && !body?.outgoing && !body?.sent_requests ? rows.filter((request) => String(request.sender_id ?? request.sender?.id ?? request.requesterId ?? "") === String(uid ?? "") || (email && (request.sender_email ?? request.sender?.email) === email)) : []),
      received: unwrapArray(body?.received ?? body?.incoming ?? body?.received_requests ?? body?.data?.received)
        .concat(rows.length && !body?.received && !body?.incoming && !body?.received_requests ? rows.filter((request) => String(request.recipient_id ?? request.recipient?.id ?? request.targetEmployeeId ?? request.receiver?.id ?? "") === String(uid ?? "") || (email && (request.recipient_email ?? request.recipient?.email ?? request.receiver?.email) === email)) : []),
    });
  }, [user]);

  useEffect(() => {
    let alive = true;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const monday = mondayOf(getNow());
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
        if (queryShiftId && uniqueShifts.some((shift) => String(shift.id) === queryShiftId)) {
          setSelectedShiftId(queryShiftId);
          setIsCreateModalOpen(true);
        }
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
    const unsub = subscribeShiftExchange(refreshRequests);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshRequests);
      if (typeof unsub === "function") unsub();
    };
  }, [loadRequests]);

  useEffect(() => {
    let alive = true;
    if (!selectedShift) {
      setCandidates([]);
      setCandidateId("");
      return undefined;
    }
    const curUid = user?.employeeId || user?.id;
    getExchangeCandidates(selectedShift, curUid)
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
  }, [selectedShift, user?.employeeId, user?.id]);

  const chooseShift = (value) => {
    setSelectedShiftId(value);
    setFeedback(null);
    if (value) setSearchParams({ shiftId: value });
    else setSearchParams({});
  };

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
        targetEmployeeId: candidateId,
        note: note.trim(),
        reason: note.trim(),
      });
      await loadRequests();
      setNote("");
      setCandidateId("");
      setSelectedShiftId("");
      setSearchParams({});
      setIsCreateModalOpen(false);
      setFeedback({ type: "success", text: "Đã gửi yêu cầu đổi ca. Trạng thái: Chờ đồng nghiệp." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setSending(false);
    }
  };

  const handleAccept = useCallback(async (request) => {
    setBusyId(String(request.id));
    setFeedback(null);
    try {
      await respondExchange(request.id, { action: "accept" });
      await loadRequests();
      setFeedback({ type: "success", text: "Đã chấp nhận. Yêu cầu đang chuyển Quản lý duyệt." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  }, [loadRequests]);

  const confirmDecline = async () => {
    if (!declineTarget) return;
    setBusyId(String(declineTarget.id));
    setFeedback(null);
    try {
      await respondExchange(declineTarget.id, { action: "decline", reason: declineReason.trim() });
      await loadRequests();
      setDeclineTarget(null);
      setDeclineReason("");
      setFeedback({ type: "success", text: "Đã từ chối yêu cầu đổi ca." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  };

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setBusyId(String(cancelTarget.id));
    setFeedback(null);
    try {
      await cancelExchangeRequest(cancelTarget.id);
      await loadRequests();
      setCancelTarget(null);
      setFeedback({ type: "success", text: "Đã hủy yêu cầu đổi ca." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  };

  // Combine and deduplicate
  const allList = useMemo(() => {
    const map = new Map();
    requests.received.forEach((r) => map.set(String(r.id), { ...r, _direction: "received" }));
    requests.sent.forEach((r) => {
      if (!map.has(String(r.id))) {
        map.set(String(r.id), { ...r, _direction: "sent" });
      }
    });
    return Array.from(map.values()).sort((a, b) => {
      const timeA = new Date(a.sent_at || a.created_at || a.createdAt || 0).getTime();
      const timeB = new Date(b.sent_at || b.created_at || b.createdAt || 0).getTime();
      return timeB - timeA;
    });
  }, [requests.received, requests.sent]);

  // Đồng bộ thông tin yêu cầu đổi ca đang xem chi tiết
  useEffect(() => {
    if (!detailRequest) return;
    const current = allList.find((r) => String(r.id) === String(detailRequest.id));
    if (!current && allList.length > 0) {
      setDetailRequest(null);
      setFeedback({ type: "error", text: "Không còn thông tin yêu cầu đổi ca này." });
    } else if (current) {
      setDetailRequest(current);
    }
  }, [allList, detailRequest]);

  // Tab Filtering
  const filteredRequests = useMemo(() => {
    let list = allList;
    if (activeTab === "received") {
      list = allList.filter((r) => r._direction === "received");
    } else if (activeTab === "sent") {
      list = allList.filter((r) => r._direction === "sent");
    } else if (activeTab === "history") {
      list = allList.filter((r) => ["approved", "rejected", "declined", "cancelled", "expired"].includes(requestStatus(r)));
    }

    if (searchQuery.trim()) {
      const q = stripAccents(searchQuery);
      list = list.filter((r) => {
        const sName = stripAccents(r.sender_name || r.requesterName || "");
        const rName = stripAccents(r.recipient_name || r.targetEmployeeName || "");
        const msg = stripAccents(r.note || r.reason || "");
        const shift = shiftFromRequest(r);
        const shiftName = stripAccents(shift.shiftName || shift.name || "");
        return sName.includes(q) || rName.includes(q) || msg.includes(q) || shiftName.includes(q);
      });
    }

    return list;
  }, [allList, activeTab, searchQuery]);

  const tabsConfig = [
    { id: "all", label: "Tất cả yêu cầu" },
    { id: "received", label: "Yêu cầu đến" },
    { id: "sent", label: "Yêu cầu của tôi" },
    { id: "history", label: "Lịch sử đã xong" },
  ];

  const tabCounts = {
    all: allList.length,
    received: requests.received.length,
    sent: requests.sent.length,
    history: allList.filter((r) => ["approved", "rejected", "declined", "cancelled", "expired"].includes(requestStatus(r))).length,
  };

  const currentUserId = user?.employeeId || user?.id || "";
  const currentUserEmail = user?.email || "";

  const columns = useMemo(() => [
    {
      key: "role",
      label: "Vai trò của bạn",
      width: "12%",
      align: "left",
      render: (req) => {
        const senderId = req.sender_id ?? req.sender?.id ?? req.requesterId;
        const isOutgoing =
          String(senderId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (req.sender_email ?? req.sender?.email) === currentUserEmail);
        return isOutgoing ? (
          <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 uppercase tracking-wider whitespace-nowrap">
            <ArrowUpRight className="h-3 w-3" /> Người gửi
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 uppercase tracking-wider whitespace-nowrap">
            <ArrowDownLeft className="h-3 w-3" /> Người nhận
          </span>
        );
      },
    },
    {
      key: "giveShift",
      label: "Ca cho đi",
      width: "18%",
      align: "left",
      render: (req) => {
        const shift = shiftFromRequest(req);
        const dateVal = shift.isoDate ?? shift.date ?? shift.shift_date;
        const nameVal = shift.shiftName || shift.shift_name || shift.name;
        const colors = getShiftColors(nameVal);
        return (
          <div className="space-y-0.5 min-w-[130px]">
            <div className="flex items-center gap-1.5 font-medium text-slate-900 text-[14px]">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: colors.border }} />
              <span className="tabular-nums">{formatDate(dateVal, true)}</span>
            </div>
            <div className="text-[13px] text-slate-500 font-normal">
              Ca {formatShiftName(nameVal)} · {shiftTimeRange(shift)}
            </div>
          </div>
        );
      },
    },
    {
      key: "peer",
      label: "Đồng nghiệp",
      width: "18%",
      align: "left",
      render: (req) => {
        const senderId = req.sender_id ?? req.sender?.id ?? req.requesterId;
        const isOutgoing =
          String(senderId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (req.sender_email ?? req.sender?.email) === currentUserEmail);
        const peerName = isOutgoing
          ? req.recipient_name ?? req.targetEmployeeName ?? req.recipient?.name ?? req.receiver?.name ?? "Đồng nghiệp"
          : req.sender_name ?? req.requesterName ?? req.sender?.name ?? "Người gửi";
        const peerRole = isOutgoing
          ? req.targetRoleTag ?? req.targetEmployeeRole ?? req.recipient?.roleTag ?? "Nhân viên"
          : req.requesterRoleTag ?? req.requesterRole ?? req.sender?.roleTag ?? "Nhân viên";
        return (
          <div className="flex items-center gap-2.5 min-w-[140px]">
            <Avatar name={peerName} size="sm" />
            <div>
              <span className="block font-medium text-slate-900 leading-tight">{peerName}</span>
              <span className="block text-[12px] text-slate-500 leading-tight">{peerRole}</span>
            </div>
          </div>
        );
      },
    },
    {
      key: "receiveShift",
      label: "Ca nhận",
      width: "18%",
      align: "left",
      render: (req) => {
        const shift = req.targetShift ?? req.target_shift ?? req.receiver_shift ?? req.recipient_shift;
        if (!shift || (!shift.date && !shift.isoDate && !shift.shift_date && !shift.shiftName && !shift.name)) {
          return (
            <div className="min-w-[120px]">
              <span className="block font-medium text-slate-700">Trực thay ca</span>
              <span className="block text-[12px] text-slate-400">Không nhận lại ca</span>
            </div>
          );
        }
        const dateVal = shift.isoDate ?? shift.date ?? shift.shift_date;
        const nameVal = shift.shiftName || shift.shift_name || shift.name;
        const colors = getShiftColors(nameVal);
        return (
          <div className="space-y-0.5 min-w-[130px]">
            <div className="flex items-center gap-1.5 font-medium text-slate-900">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: colors.border }} />
              <span className="tabular-nums">{formatDate(dateVal)}</span>
            </div>
            <div className="text-[12px] text-slate-500">
              {formatShiftName(nameVal)} ({shiftTimeRange(shift)})
            </div>
          </div>
        );
      },
    },
    {
      key: "reason",
      label: "Hình thức & lý do",
      width: "18%",
      align: "left",
      render: (req) => {
        const targetShift = req.targetShift ?? req.target_shift ?? req.receiver_shift ?? req.recipient_shift;
        const exchangeType = req.exchangeType ?? (targetShift ? "swap" : "cover");
        const typeLabel = exchangeType === "swap" ? "Hoán đổi 2 ca" : "Nhờ làm thay ca";
        const noteText = req.note ?? req.reason ?? req.message;
        const status = requestStatus(req);
        const rejectReason = req.rejectReason ?? req.response_reason ?? (status === "rejected" ? req.managerNote : "");
        return (
          <div className="min-w-[170px] max-w-xs space-y-1">
            <span className="block font-medium text-slate-900">{typeLabel}</span>
            {noteText && (
              <span className="line-clamp-2 text-[13px] text-slate-600 italic" title={noteText}>
                "{noteText}"
              </span>
            )}
            {rejectReason && (
              <span className="block text-[12px] font-medium text-rose-600">
                Lý do từ chối: {rejectReason}
              </span>
            )}
            <span className="block text-[11px] text-slate-400">
              {req.id && `${req.id} • `}Đăng lúc {sentAt(req)}
            </span>
          </div>
        );
      },
    },
    {
      key: "status",
      label: "Trạng thái",
      width: "10%",
      align: "center",
      render: (req) => {
        const status = requestStatus(req);
        return (
          <div className="flex items-center justify-center min-w-[100px]">
            <StatusBadge tone={STATUS_TONES[status]}>
              {STATUS_LABELS[status] || status}
            </StatusBadge>
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Hành động",
      width: "6%",
      align: "center",
      render: (req) => {
        const status = requestStatus(req);
        const senderId = req.sender_id ?? req.sender?.id ?? req.requesterId;
        const recipientId = req.recipient_id ?? req.recipient?.id ?? req.targetEmployeeId ?? req.receiver?.id;
        const isOutgoing =
          String(senderId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (req.sender_email ?? req.sender?.email) === currentUserEmail);
        const isIncoming =
          String(recipientId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (req.recipient_email ?? req.recipient?.email ?? req.receiver?.email) === currentUserEmail) ||
          !isOutgoing;

        const canCancel = isOutgoing && ["pending_employee", "pending_manager"].includes(status);
        const canRespond = isIncoming && status === "pending_employee";

        if (canRespond) {
          return (
            <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
              <Button
                variant="outline"
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  setDeclineTarget(req);
                  setDeclineReason("");
                }}
                icon={<X className="h-3.5 w-3.5" />}
              >
                Từ chối
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={busyId === String(req.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleAccept(req);
                }}
                icon={<Check className="h-3.5 w-3.5" />}
              >
                {busyId === String(req.id) ? "Đang xử lý..." : "Chấp nhận"}
              </Button>
            </div>
          );
        }

        if (canCancel) {
          return (
            <div className="flex items-center justify-center whitespace-nowrap">
              <Button
                variant="outline"
                size="sm"
                disabled={busyId === String(req.id)}
                onClick={(e) => {
                  e.stopPropagation();
                  setCancelTarget(req);
                }}
              >
                {busyId === String(req.id) ? "Đang xử lý..." : "Hủy"}
              </Button>
            </div>
          );
        }

        return (
          <div className="flex items-center justify-center">
            <span className="text-[12px] text-slate-400">—</span>
          </div>
        );
      },
    },
  ], [currentUserId, currentUserEmail, busyId, handleAccept]);

  return (
    <div className={`${STAFF_LAYOUT.blockGap} min-w-0`}>
      {feedback && (
        <div role="status" className={`flex items-start gap-2.5 rounded-2xl border px-4 py-3 text-[14px] ${feedback.type === "success" ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-rose-200 bg-rose-50 text-rose-700"}`}>
          {feedback.type === "success" ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {loadError && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-700">
          <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />{loadError}</span>
          <button type="button" onClick={() => window.location.reload()} className="inline-flex shrink-0 items-center gap-1 font-medium cursor-pointer hover:underline"><RefreshCw className="h-4 w-4" /> Thử lại</button>
        </div>
      )}

      {/* PAGE HEADER CHUẨN */}
      <PageHeader
        breadcrumb={["Lịch và ca", "Đổi ca"]}
        icon="swap"
        title="Đổi ca"
        description="Gửi yêu cầu hoán đổi ca làm việc cho đồng nghiệp và theo dõi tiến trình phê duyệt của Quản lý."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActiveTab("history")}
            >
              Lịch sử đổi ca
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Tạo yêu cầu đổi ca
            </Button>
          </div>
        }
      />

      {/* MỘT PAGECARD DUY NHẤT CHỨA TẤT CẢ NỘI DUNG */}
      <PageCard className="space-y-4 min-w-0">
        {/* HÀNG 1: StatusTabs | HÀNG 2: SearchInput */}
        <div className="space-y-3 min-w-0 w-full">
          <div className="w-full min-w-0 overflow-x-auto pb-1">
            <StatusTabs
              tabs={tabsConfig}
              value={activeTab}
              onChange={setActiveTab}
              counts={tabCounts}
            />
          </div>
          <div className="w-full min-w-0 pt-1 border-t border-slate-100">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm theo tên, ca, lý do..."
              onClear={() => setSearchQuery("")}
              className="w-full min-w-0"
            />
          </div>
        </div>

        {/* NỘI DUNG BẢNG */}
        {loading ? (
          <div className="rounded-xl border border-slate-200/90 bg-white p-12 text-center text-[14px] text-slate-500 flex items-center justify-center gap-2.5 shadow-2xs">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#0F172A]" />
            Đang tải danh sách đổi ca...
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-10 text-center">
            <p className="text-[14.5px] font-semibold text-slate-700">
              {searchQuery
                ? "Không có kết quả phù hợp"
                : activeTab === "received"
                ? "Tuyệt vời! Bạn không có yêu cầu đổi ca nào cần xử lý lúc này."
                : activeTab === "sent"
                ? "Bạn chưa gửi yêu cầu đổi ca nào."
                : activeTab === "history"
                ? "Chưa có lịch sử đổi ca đã hoàn tất."
                : "Không có yêu cầu đổi ca nào phù hợp với bộ lọc hiện tại."}
            </p>
            <p className="mt-1 text-[13px] text-slate-500 font-normal">
              {activeTab === "sent"
                ? "Hãy chọn ca của bạn để gửi đề nghị đổi ca cho đồng nghiệp."
                : "Mọi thay đổi sẽ tự động hiển thị ngay khi có cập nhật mới."}
            </p>
          </div>
        ) : (
          <Table
            variant="clean"
            columns={columns}
            rows={filteredRequests}
            minWidth={880}
            onRowClick={(row) => setDetailRequest(row)}
            rowAriaLabel={(row) => `Xem chi tiết yêu cầu đổi ca ${row.id || ""}`}
          />
        )}
      </PageCard>

      {/* MODAL TẠO YÊU CẦU ĐỔI CA (CHUẨN TRÊN MỌI KÍCH THƯỚC MÀN HÌNH) */}
      <Modal
        isOpen={isCreateModalOpen}
        title="Tạo yêu cầu đổi ca"
        onClose={() => setIsCreateModalOpen(false)}
        size="lg"
      >
        <form onSubmit={submitRequest} className="space-y-5">
          {/* Nhóm 1: Thông tin ca làm việc */}
          <div>
            <h4 className="mb-3 text-[14px] font-semibold text-slate-900">Thông tin ca làm việc</h4>
            <div>
              <label htmlFor="shift-select-input" className="block mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                Chọn ca bạn muốn đổi <span className="text-rose-500">*</span>
              </label>
              <select
                id="shift-select-input"
                value={selectedShiftId}
                onChange={(e) => chooseShift(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-800 outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0]"
              >
                <option value="">-- Chọn ca đã công bố --</option>
                {shifts.map((shift) => (
                  <option key={shift.id} value={shift.id}>
                    {formatDate(shift.date)} · Ca {shift.shiftName} ({shift.startTime}–{shift.endTime}) · {shift.roleTag}
                  </option>
                ))}
              </select>
            </div>

            {selectedShift && (() => {
              const colors = getShiftColors(selectedShift.shiftName || selectedShift.name);
              return (
                <div
                  className="mt-3 rounded-xl p-3 text-[12.5px]"
                  style={{
                    borderLeftWidth: "4px",
                    borderLeftColor: colors.border,
                    backgroundColor: colors.bg,
                  }}
                >
                  <div className="font-bold text-slate-900">
                    {formatDate(selectedShift.date, true)} · {formatShiftName(selectedShift.shiftName)}
                  </div>
                  <div className="mt-0.5 flex items-center gap-2 text-slate-700">
                    <span className="font-semibold">{selectedShift.startTime} – {selectedShift.endTime}</span>
                    <span>·</span>
                    <span>{selectedShift.roleTag}</span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Nhóm 2: Đồng nghiệp & Lý do */}
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <h4 className="text-[14px] font-semibold text-slate-900">Đồng nghiệp & Lý do</h4>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="candidate-select-input" className="block text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                  Đồng nghiệp nhận ca <span className="text-rose-500">*</span>
                </label>
                {selectedShift && (
                  <span className="text-[11.5px] text-slate-500">
                    {eligibleCandidates.length} người phù hợp
                  </span>
                )}
              </div>
              <select
                id="candidate-select-input"
                value={candidateId}
                onChange={(e) => setCandidateId(e.target.value)}
                disabled={!selectedShift || loadingCandidates}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-800 outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0] disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">
                  {!selectedShift
                    ? "-- Chọn ca trước để tìm đồng nghiệp --"
                    : loadingCandidates
                    ? "Đang đối soát điều kiện..."
                    : "-- Chọn đồng nghiệp nhận ca --"}
                </option>
                {eligibleCandidates.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {(c.roles && c.roles.length > 0 ? c.roles.join(", ") : (c.role_tag ?? c.roleTag ?? c.role ?? ""))}
                  </option>
                ))}
              </select>
              {chosenCandidate && !isCandidateEligible(chosenCandidate, selectedShift) && (
                <span className="mt-1 block text-xs text-rose-600 font-medium">
                  {chosenCandidate.reason || "Đồng nghiệp không đủ điều kiện nhận ca."}
                </span>
              )}
            </div>

            <div>
              <label htmlFor="exchange-note-input" className="block mb-1.5 text-[12px] font-semibold uppercase tracking-wider text-slate-600">
                Lý do ngắn gọn
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {REASON_SHORTCUTS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setNote((prev) => (prev ? `${prev}; ${tag}` : tag).slice(0, 200))}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11.5px] font-medium text-slate-600 hover:bg-[#CBE3F0] hover:text-[#0F172A] hover:border-[#CBE3F0] transition-colors cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <textarea
                id="exchange-note-input"
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, 200))}
                rows={3}
                maxLength={200}
                placeholder="Ghi chú thêm cho đồng đội (nếu có)..."
                className="w-full resize-none rounded-xl border border-slate-200 px-3 py-2 text-[13.5px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0]"
              />
              <div className="flex justify-between items-center mt-1 text-[11px] text-slate-400">
                <span>Tối đa 200 ký tự</span>
                <span>{note.length}/200</span>
              </div>
            </div>
          </div>

          {/* Quy định đổi ca */}
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-2 text-[12.5px] text-slate-600">
            <div className="flex items-center gap-1.5 text-[#0F172A] font-semibold text-[13.5px]">
              <ShieldCheck className="h-4 w-4 text-[#0F172A]" />
              <span>Quy định đổi ca</span>
            </div>
            <p className="leading-relaxed font-normal text-slate-600">
              Yêu cầu cần gửi trước giờ vào ca ít nhất <strong>4 tiếng</strong>. Mọi thỏa thuận đổi ca sẽ chính thức có hiệu lực sau khi Quản lý phê duyệt trên hệ thống.
            </p>
            <div className="pt-2 space-y-1.5 border-t border-slate-200/60 text-[11.5px] text-slate-500 font-normal">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F172A]" />
                <span>Chỉ đổi giữa nhân sự cùng vị trí chuyên môn</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0F172A]" />
                <span>Đảm bảo nghỉ tối thiểu 12 tiếng giữa 2 ca</span>
              </div>
            </div>
          </div>

          {/* Chân modal: Hủy / Gửi yêu cầu (nút chính navy, vô hiệu khi đang gửi) */}
          <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              disabled={sending || !selectedShift || !candidateId || !chosenCandidate || !isCandidateEligible(chosenCandidate, selectedShift)}
              icon={sending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            >
              {sending ? "Đang gửi yêu cầu..." : "Gửi yêu cầu đổi ca"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL TỪ CHỐI YÊU CẦU */}
      <Modal
        isOpen={Boolean(declineTarget)}
        title="Từ chối yêu cầu đổi ca"
        onClose={() => { setDeclineTarget(null); setDeclineReason(""); }}
      >
        <div className="space-y-4">
          <p className="text-[14px] text-slate-600">
            Bạn đang từ chối yêu cầu đổi ca từ <strong>{declineTarget?.sender_name || declineTarget?.requesterName || "Đồng nghiệp"}</strong>.
          </p>
          <div>
            <label htmlFor="decline-reason-input" className="block mb-1.5 text-[13px] font-semibold text-slate-700">
              Lý do từ chối <span className="font-normal text-slate-400">(tùy chọn)</span>
            </label>
            <textarea
              id="decline-reason-input"
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value.slice(0, 200))}
              rows={3}
              maxLength={200}
              placeholder="Nhập lý do để đồng nghiệp hiểu và tìm người khác..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0]"
            />
          </div>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              onClick={() => { setDeclineTarget(null); setDeclineReason(""); }}
            >
              Hủy
            </Button>
            <Button
              variant="danger"
              disabled={busyId === String(declineTarget?.id)}
              onClick={confirmDecline}
            >
              {busyId === String(declineTarget?.id) ? "Đang xử lý..." : "Xác nhận từ chối"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL HỦY YÊU CẦU */}
      <Modal
        isOpen={Boolean(cancelTarget)}
        title="Hủy yêu cầu đổi ca"
        onClose={() => setCancelTarget(null)}
      >
        <div className="space-y-4">
          <p className="text-[14px] text-slate-600">
            Bạn có chắc chắn muốn hủy yêu cầu đổi ca này không? Sau khi hủy, yêu cầu sẽ được chuyển sang trạng thái "Đã hủy" và đồng nghiệp không thể tiếp nhận nữa.
          </p>
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <Button
              variant="outline"
              onClick={() => setCancelTarget(null)}
            >
              Quay lại
            </Button>
            <Button
              variant="danger"
              disabled={busyId === String(cancelTarget?.id)}
              onClick={confirmCancel}
            >
              {busyId === String(cancelTarget?.id) ? "Đang xử lý..." : "Xác nhận hủy"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL CHI TIẾT YÊU CẦU ĐỔI CA (CHUẨN 2 CỘT THEO MANAGER) */}
      {detailRequest && (() => {
        const dStatus = requestStatus(detailRequest);
        const dSenderId = detailRequest.sender_id ?? detailRequest.sender?.id ?? detailRequest.requesterId;
        const dRecipientId = detailRequest.recipient_id ?? detailRequest.recipient?.id ?? detailRequest.targetEmployeeId ?? detailRequest.receiver?.id;
        const isOutgoing =
          String(dSenderId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (detailRequest.sender_email ?? detailRequest.sender?.email) === currentUserEmail);
        const isIncoming =
          String(dRecipientId ?? "") === String(currentUserId) ||
          (Boolean(currentUserEmail) && (detailRequest.recipient_email ?? detailRequest.recipient?.email ?? detailRequest.receiver?.email) === currentUserEmail) ||
          !isOutgoing;

        const senderName = isOutgoing ? (user?.name || "Bạn") : (detailRequest.sender_name ?? detailRequest.requesterName ?? detailRequest.sender?.name ?? "Người gửi");
        const senderRole = isOutgoing ? (user?.roleTag || "Nhân viên") : (detailRequest.requesterRoleTag ?? detailRequest.requesterRole ?? detailRequest.sender?.roleTag ?? "Nhân viên");

        const recipientName = isOutgoing ? (detailRequest.recipient_name ?? detailRequest.targetEmployeeName ?? detailRequest.recipient?.name ?? detailRequest.receiver?.name ?? "Đồng nghiệp") : (user?.name || "Bạn");
        const recipientRole = isOutgoing ? (detailRequest.targetRoleTag ?? detailRequest.targetEmployeeRole ?? detailRequest.recipient?.roleTag ?? "Nhân viên") : (user?.roleTag || "Nhân viên");

        const giveShift = shiftFromRequest(detailRequest);
        const targetShift = detailRequest.targetShift ?? detailRequest.target_shift ?? detailRequest.receiver_shift ?? detailRequest.recipient_shift;
        const exchangeType = detailRequest.exchangeType ?? (targetShift ? "swap" : "cover");
        const typeLabel = exchangeType === "swap" ? "Hoán đổi 2 ca" : "Nhờ làm thay ca";
        const noteText = detailRequest.note ?? detailRequest.reason ?? detailRequest.message;
        const rejectReason = detailRequest.rejectReason ?? detailRequest.response_reason ?? (dStatus === "rejected" ? detailRequest.managerNote : "");

        const canCancel = isOutgoing && ["pending_employee", "pending_manager"].includes(dStatus);
        const canRespond = isIncoming && dStatus === "pending_employee";

        return (
          <Modal
            open={Boolean(detailRequest)}
            onClose={() => setDetailRequest(null)}
            size="md"
            header={
              <div className="flex items-center gap-3 min-w-0">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#CBE3F0] text-[#0F172A] shrink-0">
                  <ArrowLeftRight className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Chi tiết yêu cầu đổi ca
                    </h2>
                    <StatusBadge tone={STATUS_TONES[dStatus]}>
                      {STATUS_LABELS[dStatus] || dStatus}
                    </StatusBadge>
                  </div>
                  <p className="text-[12px] text-slate-500 mt-0.5">
                    Gửi lúc {sentAt(detailRequest)}
                  </p>
                </div>
              </div>
            }
            footer={
              <>
                {canRespond && (
                  <>
                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={() => {
                        const target = detailRequest;
                        setDetailRequest(null);
                        setDeclineTarget(target);
                        setDeclineReason("");
                      }}
                      icon={<X className="h-4 w-4" />}
                    >
                      Từ chối
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="md"
                      disabled={busyId === String(detailRequest.id)}
                      onClick={async () => {
                        const target = detailRequest;
                        setDetailRequest(null);
                        await handleAccept(target);
                      }}
                      icon={<Check className="h-4 w-4" />}
                    >
                      {busyId === String(detailRequest.id) ? "Đang xử lý..." : "Chấp nhận"}
                    </Button>
                  </>
                )}
                {canCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    disabled={busyId === String(detailRequest.id)}
                    onClick={() => {
                      const target = detailRequest;
                      setDetailRequest(null);
                      setCancelTarget(target);
                    }}
                  >
                    Hủy yêu cầu
                  </Button>
                )}
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={() => setDetailRequest(null)}
                >
                  Đóng
                </Button>
              </>
            }
          >
            <div className="p-6 space-y-4 min-w-0 w-full">
              <dl className="divide-y divide-[#E5ECF1] border-y border-[#E5ECF1]">
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Ngày làm</dt>
                  <dd className="font-medium text-[#0F172A] text-right">
                    {formatDate(giveShift.isoDate ?? giveShift.date, true)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Ca làm việc</dt>
                  <dd className="font-medium text-[#0F172A] text-right flex items-center gap-1.5 flex-wrap justify-end">
                    {(() => {
                      const c = getShiftColors(giveShift.shiftName);
                      return (
                        <>
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: c.border }} />
                          <span className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: c.bg, color: c.text }}>
                            Ca {giveShift.shiftName}
                          </span>
                        </>
                      );
                    })()}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Người gửi</dt>
                  <dd className="font-medium text-[#0F172A] text-right">
                    {senderName} {senderRole ? `(${senderRole})` : ""}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Người nhận</dt>
                  <dd className="font-medium text-[#0F172A] text-right">
                    {recipientName} {recipientRole ? `(${recipientRole})` : ""}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Hình thức</dt>
                  <dd className="font-medium text-[#0F172A] text-right">{typeLabel}</dd>
                </div>
              </dl>

              {noteText && (
                <div>
                  <h4 className="text-[14px] font-medium text-[#0F172A] mb-1.5">Lời nhắn</h4>
                  <div className="bg-[#F4F7F9] border border-[#E5ECF1] rounded-xl p-3 text-[13.5px] text-[#0F172A] leading-relaxed break-words">
                    {noteText}
                  </div>
                </div>
              )}

              {rejectReason && (
                <div>
                  <h4 className="text-[14px] font-medium text-rose-600 mb-1">Lý do từ chối</h4>
                  <p className="text-[13.5px] text-rose-600">
                    {rejectReason}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-[#E5ECF1]">
                <h4 className="text-[14px] font-medium text-[#0F172A] mb-3">Tiến trình xử lý</h4>
                <div className="space-y-2 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">1. Đã gửi:</span>
                    <span className="font-medium text-[#0F172A]">{sentAt(detailRequest)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">2. Đồng nghiệp phản hồi:</span>
                    <span className="font-medium text-[#0F172A]">
                      {dStatus === "pending_employee" || dStatus === "pending_peer"
                        ? "Đang chờ phản hồi"
                        : dStatus === "declined"
                        ? "Đã từ chối"
                        : "Đã đồng ý"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">3. Quản lý xem xét:</span>
                    <span className="font-medium text-[#0F172A]">
                      {dStatus === "pending_manager"
                        ? "Đang chờ xem xét"
                        : ["approved", "rejected"].includes(dStatus)
                        ? "Đã xem xét"
                        : "Chưa tới bước này"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">4. Kết quả:</span>
                    <span className={`font-medium ${
                      dStatus === "approved"
                        ? "text-emerald-700"
                        : dStatus === "rejected" || dStatus === "declined"
                        ? "text-rose-600"
                        : dStatus === "cancelled"
                        ? "text-slate-600"
                        : "text-amber-700"
                    }`}>
                      {STATUS_LABELS[dStatus] || dStatus}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}
