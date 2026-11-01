/**
 * File: src/pages/employees/LeavePage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Tạo và theo dõi đơn xin nghỉ phép (US20, US21, US22, US23)
 * Bố cục chuẩn theo trang Đổi ca (ShiftExchangePage):
 * - PageHeader: breadcrumbs, icon, tiêu đề "Nghỉ phép", subtitle, nút "Tạo đơn xin nghỉ"
 * - Duy nhất 1 PageCard: StatusTabs -> SearchInput -> Bảng Table (variant="clean")
 * - Bảng hiển thị: Ca xin nghỉ (chấm màu + ngày, ca + giờ), Lý do nghỉ, Thời gian gửi, Trạng thái (StatusBadge), Thao tác (Hủy)
 * - Modal tạo đơn chuẩn đồng bộ
 */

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
  Send,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import { getMySchedule } from "../../services/scheduleService.js";
import { getOpenShifts } from "../../services/openShiftService.js";
import {
  cancelLeaveRequest,
  getLeaveRequests,
  submitLeave,
  subscribeLeave,
} from "../../services/leaveService.js";
import { PageHeader, PageCard, SearchInput } from "../../components/PageKit.jsx";
import { StatusTabs } from "../../components/PageKit";
import { Table } from "../../components/TableKit";
import { Button } from "../../components/FormKit";
import { Modal } from "../../components/FormKit";
import { StatusBadge } from "../../components/TableKit.jsx";
import { getShiftColors } from "../../lib/shiftColors.js";
import STAFF_LAYOUT from "../../lib/layoutTokens.js";
import { getNow } from "../../lib/dateUtils.js";


const STATUS_LABELS = {
  pending: "Chờ duyệt",
  pending_approval: "Chờ duyệt",
  approved: "Đã duyệt",
  replacement_confirmed: "Đã duyệt",
  rejected: "Bị từ chối",
  cancelled: "Đã hủy",
};

const STATUS_TONES = {
  pending: "warning",
  pending_approval: "warning",
  approved: "success",
  replacement_confirmed: "success",
  rejected: "error",
  cancelled: "neutral",
};

function statusOf(request) {
  return String(request?.status || "pending").toLowerCase();
}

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
  const published = schedule?.published ?? schedule?.official_published ?? schedule?.is_official_published ?? schedule?.isOfficialPublished ?? schedule?.is_published;
  if (published === false || ["0", "false", "no"].includes(String(published).toLowerCase())) return [];
  const values = Array.isArray(schedule) ? schedule : schedule?.myShifts ?? schedule?.shifts ?? schedule?.events ?? schedule?.schedule_items ?? [];

  return values
    .filter((shift) => {
      const official = shift.published ?? shift.is_official ?? shift.isOfficial;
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
    .filter((shift) => shift.date && shift.startsAt > getNow() && !/pending_(exchange|leave)|leave_pending|waiting/.test(shift.status))
    .sort((a, b) => a.startsAt - b.startsAt);
}

function listFrom(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.requests)) return payload.requests;
  return [];
}

function formatDate(value, includeWeekday = true) {
  if (!value) return "Chưa có thông tin ca";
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

function formatTimeRange(timeStr) {
  if (!timeStr) return "--:-- – --:--";
  const str = String(timeStr).trim();
  if (str.includes(" - ")) return str.replace(" - ", " – ");
  if (str.includes("-")) return str.replace("-", " – ");
  return str;
}

function shiftFromRequest(request, shiftsList = []) {
  const shiftObj = request.shift ?? request.schedule_shift ?? request.work_shift ?? null;
  const shiftId = request.shift_id ?? request.shiftId ?? shiftObj?.id;
  const matchedScheduleShift = shiftsList.find((s) => String(s.id) === String(shiftId));

  const dateVal =
    request.shiftDate ??
    request.isoDate ??
    request.date ??
    request.shift_date ??
    shiftObj?.shiftDate ??
    shiftObj?.date ??
    matchedScheduleShift?.date;

  const nameVal =
    request.shiftName ??
    request.shift_name ??
    request.name ??
    shiftObj?.shiftName ??
    shiftObj?.shift_name ??
    shiftObj?.name ??
    matchedScheduleShift?.shiftName;

  const timeVal =
    request.shiftTime ??
    request.time ??
    (request.startTime && request.endTime ? `${request.startTime} - ${request.endTime}` : null) ??
    (shiftObj?.startTime && shiftObj?.endTime ? `${shiftObj.startTime} - ${shiftObj.endTime}` : null) ??
    (shiftObj?.start_time && shiftObj?.end_time ? `${shiftObj.start_time} - ${shiftObj.end_time}` : null) ??
    (matchedScheduleShift ? `${matchedScheduleShift.startTime} - ${matchedScheduleShift.endTime}` : null);

  const roleTag =
    request.roleTag ??
    request.role_tag ??
    shiftObj?.roleTag ??
    shiftObj?.role_tag ??
    matchedScheduleShift?.roleTag;

  return {
    id: shiftId,
    date: dateVal,
    shiftName: nameVal,
    time: timeVal,
    roleTag,
    hasShiftInfo: Boolean(dateVal || nameVal),
  };
}

function formatSubmittedAt(request) {
  const raw = request.createdAt ?? request.created_at ?? request.submitted_at ?? request.sent_at;
  if (!raw) return "—";
  const str = String(raw).trim();
  const dmyMatch = str.match(/^(\d{1,2}\/\d{1,2}\/\d{4})(?:\s+|T)(\d{2}:\d{2})/);
  if (dmyMatch) {
    return `${dmyMatch[1]} · ${dmyMatch[2]}`;
  }
  const dateObj = new Date(str);
  if (Number.isNaN(dateObj.getTime())) {
    return str;
  }
  const d = String(dateObj.getDate()).padStart(2, "0");
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const y = dateObj.getFullYear();
  const time = dateObj.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
  return `${d}/${m}/${y} · ${time}`;
}

function getCancelEligibility(req, openShifts = []) {
  const s = statusOf(req);
  if (["cancelled", "rejected"].includes(s)) {
    return { canCancel: false, reason: null };
  }
  if (s === "replacement_confirmed") {
    return { canCancel: false, reason: "Không thể hủy vì đã có người thay thế" };
  }
  const reqDate = req.date || req.shift_date;
  const linkedOpen = openShifts.find(
    (os) => !os.cancelled && os.date === reqDate && (os.shiftName === req.shiftName || os.shiftId === req.shiftId || os.shiftCode === req.shiftId)
  );
  if (linkedOpen) {
    const isFilled = linkedOpen.status === "filled" || (linkedOpen.claims && linkedOpen.claims.length > 0);
    if (isFilled) {
      return { canCancel: false, reason: "Không thể hủy vì đã có người nhận ca" };
    }
    return {
      canCancel: true,
      hasOpenShift: true,
      reason: null,
    };
  }
  if (["pending", "pending_approval", "approved", "replacement_pending"].includes(s)) {
    return { canCancel: true, reason: null };
  }
  return { canCancel: false, reason: null };
}

function errorText(error) {
  return error?.response?.data?.message ?? error?.message ?? "Không thể thực hiện thao tác. Vui lòng thử lại.";
}

export default function LeavePage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryShiftId = searchParams.get("shiftId");

  const [shifts, setShifts] = useState([]);
  const [requests, setRequests] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [selectedShiftId, setSelectedShiftId] = useState(queryShiftId ?? "");
  const [reason, setReason] = useState("");
  const [formOpen, setFormOpen] = useState(Boolean(queryShiftId));
  const [detailRequest, setDetailRequest] = useState(null);
  const [openShifts, setOpenShifts] = useState([]);
  const [confirmCancelRequest, setConfirmCancelRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [loadError, setLoadError] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [formError, setFormError] = useState("");

  const selectedShift = shifts.find((shift) => String(shift.id) === String(selectedShiftId));
  const unavailableShiftIds = useMemo(() => new Set(requests
    .filter((request) => ["pending", "pending_approval", "approved", "replacement_confirmed"].includes(statusOf(request)))
    .map((request) => String(request.shift_id ?? request.shiftId ?? request.shift?.id))), [requests]);

  // Đồng bộ thông tin đơn đang xem chi tiết khi dữ liệu cập nhật
  useEffect(() => {
    if (!detailRequest) return;
    const current = requests.find((r) => String(r.id) === String(detailRequest.id));
    if (!current && requests.length > 0) {
      setDetailRequest(null);
      setFeedback({ type: "error", text: "Không còn thông tin đơn nghỉ này." });
    } else if (current) {
      setDetailRequest(current);
    }
  }, [requests, detailRequest]);

  const loadData = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    if (!silent) setLoadError("");
    try {
      const monday = mondayOf(getNow());
      const weekStarts = Array.from({ length: 5 }, (_, index) => {
        const date = new Date(monday);
        date.setDate(date.getDate() + index * 7);
        return isoDate(date);
      });
      const currentUid = user?.employeeId || user?.id;
      const [scheduleResponses, leaveResponse, openShiftsRes] = await Promise.all([
        Promise.all(weekStarts.map((weekStart) => getMySchedule({
          week_start: weekStart,
          view: "official",
          employeeId: currentUid,
          currentUserId: currentUid,
        }))),
        getLeaveRequests(),
        getOpenShifts().catch(() => []),
      ]);
      setOpenShifts(openShiftsRes || []);
      const now = getNow();
      const allShifts = scheduleResponses.flatMap(normalizeShifts).filter((shift) => {
        const shiftDate = shift.date || shift.isoDate;
        if (!shiftDate) return true;
        const [sh, sm] = (shift.startTime || "00:00").split(":").map(Number);
        const [y, m, d] = shiftDate.split("-").map(Number);
        const startDt = new Date(y, m - 1, d, sh, sm);
        return startDt > now;
      });
      setShifts([...new Map(allShifts.map((shift) => [String(shift.id), shift])).values()]);
      const userRequests = listFrom(leaveResponse).filter((r) => {
        const reqEmpId = r.employeeId || r.employee_id;
        return String(reqEmpId) === String(currentUid);
      });
      setRequests(userRequests);
      setLoadError("");
    } catch (error) {
      setLoadError(errorText(error));
    } finally {
      if (!silent) setLoading(false);
    }
  }, [user?.employeeId, user?.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Live synchronization with database changes (Manager approval / rejection / etc.)
  useEffect(() => {
    const unsubscribe = subscribeLeave(() => loadData({ silent: true }));
    return () => unsubscribe();
  }, [loadData]);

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
      setFormError("Vui lòng chọn ca làm việc cần xin nghỉ.");
      return;
    }
    if (selectedShift.startsAt <= getNow()) {
      setFormError("Không thể gửi yêu cầu cho ca đã bắt đầu hoặc đã kết thúc.");
      return;
    }
    if (unavailableShiftIds.has(String(selectedShift.id))) {
      setFormError("Ca này đã có đơn xin nghỉ trước đó hoặc đang chờ duyệt.");
      return;
    }
    if (!reason.trim()) {
      setFormError("Vui lòng nhập lý do nghỉ.");
      return;
    }

    setSaving(true);
    try {
      const currentUserId = user?.employeeId || user?.id || "NV001";
      const currentUserName = user?.name || "Nhân viên";
      await submitLeave({
        shift_id: selectedShift.id,
        shiftId: selectedShift.id,
        shiftDate: formatDate(selectedShift.date, true),
        isoDate: selectedShift.date,
        date: selectedShift.date,
        shiftName: selectedShift.shiftName,
        shiftTime: `${selectedShift.startTime} - ${selectedShift.endTime}`,
        startTime: selectedShift.startTime,
        endTime: selectedShift.endTime,
        shift: selectedShift,
        employeeId: currentUserId,
        employeeName: currentUserName,
        roleTag: selectedShift.roleTag,
        leaveType: "emergency",
        leaveTypeName: "Nghỉ việc riêng đột xuất",
        reason: reason.trim(),
      });
      await loadData({ silent: true });
      setFeedback({ type: "success", text: "Đã gửi yêu cầu nghỉ thành công." });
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

  const cancelRequest = useCallback(async (request) => {
    setBusyId(String(request.id));
    setFeedback(null);
    try {
      await cancelLeaveRequest(request.id);
      await loadData({ silent: true });
      setFeedback({ type: "success", text: "Đã hủy yêu cầu nghỉ." });
    } catch (error) {
      setFeedback({ type: "error", text: errorText(error) });
    } finally {
      setBusyId("");
    }
  }, [loadData]);

  const tabsConfig = [
    { id: "all", label: "Tất cả" },
    { id: "pending", label: "Chờ duyệt" },
    { id: "approved", label: "Đã duyệt" },
    { id: "rejected", label: "Bị từ chối" },
    { id: "cancelled", label: "Đã hủy" },
  ];

  const tabCounts = useMemo(() => ({
    all: requests.length,
    pending: requests.filter((r) => ["pending", "pending_approval"].includes(statusOf(r))).length,
    approved: requests.filter((r) => ["approved", "replacement_confirmed"].includes(statusOf(r))).length,
    rejected: requests.filter((r) => statusOf(r) === "rejected").length,
    cancelled: requests.filter((r) => statusOf(r) === "cancelled").length,
  }), [requests]);

  const filteredRequests = useMemo(() => {
    let list = requests;
    if (activeTab === "pending") {
      list = list.filter((r) => ["pending", "pending_approval"].includes(statusOf(r)));
    } else if (activeTab === "approved") {
      list = list.filter((r) => ["approved", "replacement_confirmed"].includes(statusOf(r)));
    } else if (activeTab === "rejected") {
      list = list.filter((r) => statusOf(r) === "rejected");
    } else if (activeTab === "cancelled") {
      list = list.filter((r) => statusOf(r) === "cancelled");
    }

    if (searchQuery.trim()) {
      const q = stripAccents(searchQuery);
      list = list.filter((r) => {
        const shift = shiftFromRequest(r, shifts);
        const dateStr = stripAccents(shift.date ?? "");
        const formattedDateStr = stripAccents(formatDate(shift.date, true));
        const shiftNameStr = stripAccents(shift.shiftName ?? "");
        const reasonStr = stripAccents(r.reason ?? r.note ?? "");
        const statusLabel = STATUS_LABELS[statusOf(r)] ?? "";
        const statusStr = stripAccents(statusLabel);
        return (
          dateStr.includes(q) ||
          formattedDateStr.includes(q) ||
          shiftNameStr.includes(q) ||
          reasonStr.includes(q) ||
          statusStr.includes(q)
        );
      });
    }

    return list;
  }, [requests, activeTab, searchQuery, shifts]);

  const columns = useMemo(() => [
    {
      key: "shift",
      label: "Ca xin nghỉ",
      width: "24%",
      align: "left",
      render: (req) => {
        const shift = shiftFromRequest(req, shifts);
        if (!shift.hasShiftInfo) {
          return <span className="text-[13px] text-slate-400">Chưa có thông tin ca</span>;
        }
        const colors = getShiftColors(shift.shiftName);
        return (
          <div className="space-y-0.5 min-w-[160px]">
            <div className="flex items-center gap-1.5 font-medium text-slate-900 text-[14px]">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: colors.border }} />
              <span className="tabular-nums">{formatDate(shift.date, true)}</span>
            </div>
            <div className="text-[13px] text-slate-500 font-normal">
              {formatShiftName(shift.shiftName)} · {formatTimeRange(shift.time)}
            </div>
          </div>
        );
      },
    },
    {
      key: "reason",
      label: "Lý do nghỉ",
      width: "32%",
      align: "left",
      render: (req) => {
        const reasonText = req.reason ?? req.note ?? "—";
        return (
          <div className="max-w-xs min-w-[180px]">
            <span
              className="line-clamp-2 text-[14px] text-slate-700 font-normal"
              title={reasonText !== "—" ? reasonText : undefined}
            >
              {reasonText}
            </span>
          </div>
        );
      },
    },
    {
      key: "createdAt",
      label: "Thời gian gửi",
      width: "16%",
      align: "left",
      render: (req) => (
        <span className="whitespace-nowrap text-[13px] text-slate-500 tabular-nums">
          {formatSubmittedAt(req)}
        </span>
      ),
    },
    {
      key: "status",
      label: "Trạng thái",
      width: "16%",
      align: "center",
      render: (req) => {
        const s = statusOf(req);
        const tone = STATUS_TONES[s] ?? "warning";
        const label = STATUS_LABELS[s] ?? req.status ?? "Chờ duyệt";
        const rejectReason = s === "rejected" ? (req.rejectReason || req.managerNote || req.response_reason || "") : "";
        return (
          <div className="flex flex-col items-center justify-center space-y-1 min-w-[130px]">
            <StatusBadge tone={tone}>{label}</StatusBadge>
            {rejectReason && (
              <span
                className="line-clamp-2 text-center text-[13px] font-normal text-rose-600"
                title={`Lý do từ chối: ${rejectReason}`}
              >
                Lý do từ chối: {rejectReason}
              </span>
            )}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: "Thao tác",
      width: "12%",
      align: "center",
      render: (req) => {
        const s = statusOf(req);
        if (["cancelled", "rejected"].includes(s)) {
          return (
            <div className="flex items-center justify-center">
              <span className="text-[13px] text-slate-400">—</span>
            </div>
          );
        }

        const eligibility = getCancelEligibility(req, openShifts);
        const isBusy = busyId === String(req.id);

        if (!eligibility.canCancel) {
          return (
            <div className="flex items-center justify-center">
              <span
                title={eligibility.reason}
                className="inline-block max-w-[140px] truncate text-[11.5px] text-slate-400 cursor-not-allowed italic"
              >
                {eligibility.reason}
              </span>
            </div>
          );
        }

        return (
          <div className="flex items-center justify-center">
            <Button
              variant="outline"
              size="sm"
              disabled={isBusy}
              onClick={(e) => {
                e.stopPropagation();
                setConfirmCancelRequest(req);
              }}
            >
              {isBusy ? "Đang hủy..." : "Hủy yêu cầu"}
            </Button>
          </div>
        );
      },
    },
  ], [shifts, busyId, openShifts]);

  return (
    <div className={STAFF_LAYOUT.blockGap}>
      {feedback && (
        <div
          role="status"
          className={`flex items-start justify-between gap-3 rounded-2xl border px-4 py-3 text-[14px] ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {loadError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-700"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {loadError}
          </span>
          <button
            type="button"
            onClick={() => loadData()}
            className="inline-flex shrink-0 items-center gap-1 font-medium cursor-pointer"
          >
            <RefreshCw className="h-4 w-4" /> Thử lại
          </button>
        </div>
      )}

      {/* HEADER ĐẦU TRANG THEO CHUẨN ĐỔI CA */}
      <PageHeader
        breadcrumbs={[
          { label: "Nhân viên", to: "/employees" },
          { label: "Nghỉ phép" },
        ]}
        icon="fileText"
        title="Nghỉ phép"
        subtitle="Gửi yêu cầu nghỉ phép cho ca làm việc sắp tới và theo dõi trạng thái phê duyệt từ Quản lý."
        actions={
          <Button
            variant="primary"
            size="sm"
            icon={<Plus className="w-4 h-4" />}
            onClick={openForm}
          >
            Tạo đơn xin nghỉ
          </Button>
        }
      />

      {/* DUY NHẤT 1 CARD CHỨA BỘ LỌC VÀ BẢNG DANH SÁCH */}
      <PageCard>
        <div className="space-y-4">
          <StatusTabs
            tabs={tabsConfig}
            value={activeTab}
            onChange={setActiveTab}
            counts={tabCounts}
          />

          <div className="w-full min-w-0 pt-1 border-t border-slate-100">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Tìm kiếm theo ngày, ca làm việc, lý do..."
              onClear={() => setSearchQuery("")}
              className="w-full min-w-0"
            />
          </div>

          {loading ? (
            <div className="flex min-h-56 items-center justify-center gap-2 text-sm text-slate-500">
              <LoaderCircle className="h-5 w-5 animate-spin" /> Đang tải yêu cầu nghỉ...
            </div>
          ) : filteredRequests.length === 0 ? (
            <div className="grid min-h-60 place-items-center rounded-2xl border border-dashed border-slate-200 bg-white px-5 py-10 text-center">
              <div>
                <CalendarDays className="mx-auto h-9 w-9 text-slate-300" />
                <p className="mt-3 font-semibold text-slate-700 text-[15px]">
                  {searchQuery ? "Không có kết quả phù hợp" : "Bạn chưa có đơn xin nghỉ nào"}
                </p>
                <p className="mt-1 text-[13px] text-slate-500">
                  {searchQuery
                    ? "Thử tìm kiếm bằng từ khóa hoặc bộ lọc khác."
                    : "Bấm “Tạo đơn xin nghỉ” để chọn ca và nhập lý do."}
                </p>
                {!searchQuery && (
                  <div className="mt-4 flex justify-center">
                    <Button variant="primary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={openForm}>
                      Tạo đơn xin nghỉ
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Table
              columns={columns}
              rows={filteredRequests}
              variant="clean"
              minWidth={780}
              onRowClick={(req) => setDetailRequest(req)}
              rowAriaLabel={(req) => {
                const shift = shiftFromRequest(req, shifts);
                return `Xem chi tiết đơn xin nghỉ ${formatDate(shift.date, true)}`;
              }}
            />
          )}
        </div>
      </PageCard>

      {/* MODAL TẠO ĐƠN XIN NGHỈ (CHUẨN FORM THEO ĐỔI CA) */}
      <Modal
        open={formOpen}
        isOpen={formOpen}
        onClose={closeForm}
        title="Tạo đơn xin nghỉ phép"
        size="md"
      >
        <form onSubmit={submitRequest} className="space-y-4 text-left">
          {formError && (
            <div
              role="alert"
              className="flex gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div>
            <label htmlFor="leave-shift-select" className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wider text-slate-600">
              Ca cần xin nghỉ <span className="text-rose-500">*</span>
            </label>
            <select
              id="leave-shift-select"
              required
              value={selectedShiftId}
              onChange={(e) => {
                setSelectedShiftId(e.target.value);
                setFormError("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-[14px] text-slate-800 outline-none focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0]"
            >
              <option value="">-- Chọn ca chính thức chưa bắt đầu --</option>
              {shifts.map((shift) => {
                const isPending = unavailableShiftIds.has(String(shift.id));
                return (
                  <option
                    key={shift.id}
                    value={shift.id}
                    disabled={isPending}
                  >
                    {formatDate(shift.date, true)} · {formatShiftName(shift.shiftName)} ({shift.startTime}–{shift.endTime}) · {shift.roleTag}{isPending ? " (Đã có đơn chờ duyệt)" : ""}
                  </option>
                );
              })}
            </select>
            {!selectedShiftId && formError === "Vui lòng chọn ca làm việc cần xin nghỉ." && (
              <p className="mt-1 text-xs text-rose-600 font-medium">Vui lòng chọn ca</p>
            )}
          </div>

          {selectedShift && (() => {
            const colors = getShiftColors(selectedShift.shiftName);
            return (
              <div
                className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl p-3 text-[13px]"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: colors.border,
                  backgroundColor: colors.bg,
                }}
              >
                <span className="font-semibold text-slate-900">
                  {formatDate(selectedShift.date, true)} · {formatShiftName(selectedShift.shiftName)}
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Clock3 className="h-3.5 w-3.5" />
                  {selectedShift.startTime} – {selectedShift.endTime}
                </span>
                <span className="font-medium text-slate-600">
                  {selectedShift.roleTag}
                </span>
              </div>
            );
          })()}

          <div>
            <label htmlFor="leave-reason-textarea" className="mb-1.5 block text-[13px] font-semibold uppercase tracking-wider text-slate-600">
              Lý do xin nghỉ <span className="text-rose-500">*</span>
            </label>
            <textarea
              id="leave-reason-textarea"
              required
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setFormError("");
              }}
              rows={4}
              placeholder="Nhập lý do cụ thể gửi Quản lý phê duyệt..."
              className="w-full resize-y rounded-xl border border-slate-200 px-3 py-2 text-[14px] outline-none placeholder:text-slate-400 focus:border-[#0F172A] focus:ring-2 focus:ring-[#CBE3F0]"
            />
            {!reason.trim() && formError === "Vui lòng nhập lý do nghỉ." && (
              <p className="mt-1 text-xs text-rose-600 font-medium">Vui lòng nhập lý do</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={closeForm}
              disabled={saving}
            >
              Hủy
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={
                saving ||
                !shifts.length ||
                !selectedShift ||
                !reason.trim() ||
                unavailableShiftIds.has(String(selectedShiftId))
              }
              icon={
                saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )
              }
            >
              {saving ? "Đang gửi..." : "Gửi yêu cầu"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL CHI TIẾT ĐƠN NGHỈ PHÉP (CHUẨN FORM CHI TIẾT THEO MANAGER) */}
      {detailRequest && (() => {
        const dShift = shiftFromRequest(detailRequest, shifts);
        const dStatus = statusOf(detailRequest);
        const dRejectReason = dStatus === "rejected" ? (detailRequest.rejectReason || detailRequest.managerNote || detailRequest.response_reason || "") : "";
        const eligibility = getCancelEligibility(detailRequest, openShifts);
        const canCancel = eligibility.canCancel;
        const cannotCancelReason = eligibility.reason;
        const isBusy = busyId === String(detailRequest.id);

        return (
          <Modal
            open={Boolean(detailRequest)}
            onClose={() => setDetailRequest(null)}
            size="md"
            header={
              <div className="flex items-center gap-3 min-w-0">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#CBE3F0] text-[#0F172A] shrink-0">
                  <CalendarDays className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">
                      Chi tiết đơn nghỉ phép
                    </h2>
                    <StatusBadge tone={STATUS_TONES[dStatus]}>
                      {STATUS_LABELS[dStatus] || detailRequest.status}
                    </StatusBadge>
                  </div>
                  <p className="text-[12px] text-slate-500 mt-0.5">
                    Gửi lúc {formatSubmittedAt(detailRequest)}
                  </p>
                </div>
              </div>
            }
            footer={
              <>
                {cannotCancelReason && (
                  <span className="text-[12px] text-slate-400 italic mr-auto">
                    {cannotCancelReason}
                  </span>
                )}
                {canCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    size="md"
                    disabled={isBusy}
                    onClick={() => setConfirmCancelRequest(detailRequest)}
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
                  <dd className="font-medium text-[#0F172A] text-right">{formatDate(dShift.date, true)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Ca làm việc</dt>
                  <dd className="font-medium text-[#0F172A] text-right flex items-center gap-1.5 flex-wrap justify-end">
                    {(() => {
                      const c = getShiftColors(dShift.shiftName);
                      return (
                        <>
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: c.border }} />
                          <span className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: c.bg, color: c.text }}>
                            Ca {dShift.shiftName}
                          </span>
                          <span className="text-slate-500 text-xs">({dShift.startTime} – {dShift.endTime})</span>
                        </>
                      );
                    })()}
                  </dd>
                </div>
                {dShift.roleTag && (
                  <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                    <dt className="text-slate-500">Vai trò</dt>
                    <dd className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[#D9E8F5] text-[#0F172A]">
                        {dShift.roleTag}
                      </span>
                    </dd>
                  </div>
                )}
                {detailRequest.leaveTypeName && (
                  <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                    <dt className="text-slate-500">Loại nghỉ</dt>
                    <dd className="font-medium text-[#0F172A] text-right">{detailRequest.leaveTypeName}</dd>
                  </div>
                )}
              </dl>

              <div>
                <h4 className="text-[14px] font-medium text-[#0F172A] mb-1.5">Lý do nghỉ</h4>
                <div className="bg-[#F4F7F9] border border-[#E5ECF1] rounded-xl p-3 text-[13.5px] text-[#0F172A] leading-relaxed break-words">
                  {detailRequest.reason || detailRequest.note || "—"}
                </div>
              </div>

              {dRejectReason && (
                <div>
                  <h4 className="text-[14px] font-medium text-rose-600 mb-1">Lý do từ chối</h4>
                  <p className="text-[13.5px] text-rose-600">
                    {dRejectReason}
                  </p>
                </div>
              )}

              <div className="pt-2 border-t border-[#E5ECF1]">
                <h4 className="text-[14px] font-medium text-[#0F172A] mb-3">Tiến trình xử lý</h4>
                <div className="space-y-2 text-[13.5px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">1. Đã gửi:</span>
                    <span className="font-medium text-[#0F172A]">{formatSubmittedAt(detailRequest)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">2. Quản lý xem xét:</span>
                    <span className="font-medium text-[#0F172A]">
                      {canCancel ? "Đang chờ xem xét" : "Đã hoàn tất"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">3. Kết quả:</span>
                    <span className={`font-medium ${
                      dStatus === "approved" || dStatus === "replacement_confirmed"
                        ? "text-emerald-700"
                        : dStatus === "rejected"
                        ? "text-rose-600"
                        : dStatus === "cancelled"
                        ? "text-slate-600"
                        : "text-amber-700"
                    }`}>
                      {STATUS_LABELS[dStatus] || detailRequest.status}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Modal>
        );
      })()}

      {/* MODAL XÁC NHẬN HỦY ĐƠN NGHỈ PHÉP (US23) */}
      {confirmCancelRequest && (() => {
        const dShift = shiftFromRequest(confirmCancelRequest, shifts);
        const elig = getCancelEligibility(confirmCancelRequest, openShifts);
        const isBusy = busyId === String(confirmCancelRequest.id);

        return (
          <Modal
            open={Boolean(confirmCancelRequest)}
            title="Xác nhận hủy yêu cầu nghỉ phép"
            onClose={() => setConfirmCancelRequest(null)}
            size="sm"
          >
            <div className="space-y-4">
              <p className="text-[14px] text-slate-700 leading-relaxed">
                Bạn có chắc chắn muốn hủy đơn xin nghỉ ca <b className="text-slate-900">{dShift.shiftName || "làm việc"}</b> ngày <b className="text-slate-900">{formatDate(dShift.date, true)}</b>?
              </p>

              {elig.hasOpenShift && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-[13px] text-amber-800 space-y-1">
                  <p className="font-semibold text-amber-900 flex items-center gap-1.5">
                    <AlertCircle size={15} className="text-amber-600 shrink-0" />
                    Lưu ý về Chợ ca (Open Shift):
                  </p>
                  <p className="leading-relaxed text-amber-800">
                    Ca này đang được mở trên Chợ ca. Khi bạn hủy yêu cầu nghỉ, ca mở trên Chợ ca cũng sẽ tự động bị hủy và ca trực gốc sẽ được khôi phục lại cho bạn.
                  </p>
                </div>
              )}

              <p className="text-[12.5px] text-slate-500 italic">
                Sau khi xác nhận hủy, trạng thái đơn sẽ chuyển thành &ldquo;Đã hủy&rdquo;, ca trực gốc được khôi phục và hệ thống sẽ gửi thông báo cho Quản lý.
              </p>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setConfirmCancelRequest(null)}
                >
                  Đóng
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  size="md"
                  disabled={isBusy}
                  onClick={async () => {
                    await cancelRequest(confirmCancelRequest);
                    setConfirmCancelRequest(null);
                    if (detailRequest?.id === confirmCancelRequest.id) {
                      setDetailRequest(null);
                    }
                  }}
                >
                  {isBusy ? "Đang hủy..." : "Xác nhận hủy"}
                </Button>
              </div>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}
