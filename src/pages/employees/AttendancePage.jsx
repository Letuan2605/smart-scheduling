/* eslint-disable no-restricted-imports */
/**
 * File: src/pages/employees/AttendancePage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Chấm công Check-in / Check-out (US24), Lịch sử đối soát (US25/US26), Gửi giải trình chấm công
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  FileText,
  Info,
  LoaderCircle,
  LogIn,
  LogOut,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getMySchedule } from "../../services/scheduleService";
import {
  checkIn,
  checkOut,
  getAttendance,
  getAttendanceConfig,
  subscribeAttendance,
} from "../../services/attendanceService";
import {
  submitExplanation,
  listMyExplanations,
  cancelExplanation,
  getAttendanceRecordHistory,
} from "../../mocks/attendance";
import { checkLocationWithinRadius } from "../../utils/attendance";
import { PageCard, PageHeader, StatStrip } from "../../components/PageKit";
import Button from "../../components/Button";
import Modal from "../../components/Modal";
import StatusTabs from "../../components/StatusTabs";
import Table from "../../components/Table";
import { StatusBadge } from "../../components/TableKit";
import { getShiftColors } from "../../shared/shiftColors.js";
import STAFF_LAYOUT from "../../shared/layoutTokens.js";

const TIME_TABS = [
  { id: "all", label: "Tất cả" },
  { id: "month", label: "Tháng này" },
  { id: "week", label: "Tuần này" },
];

const STATUS_MAP = {
  on_time: { label: "Đúng giờ", tone: "success" },
  completed: { label: "Đúng giờ", tone: "success" },
  checked_out: { label: "Đúng giờ", tone: "success" },
  late: { label: "Đi trễ", tone: "warning" },
  early_departure: { label: "Về sớm", tone: "warning" },
  absent: { label: "Vắng mặt", tone: "danger" },
  missing_checkout: { label: "Missing-Checkout", tone: "danger" },
  missing_check_out: { label: "Missing-Checkout", tone: "danger" },
  on_leave: { label: "Nghỉ phép", tone: "neutral" },
  upcoming: { label: "Chưa diễn ra", tone: "neutral" },
  in_progress: { label: "Đang diễn ra", tone: "info" },
  checked_in: { label: "Đang diễn ra", tone: "info" },
};

function toIsoDate(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function getMonday(date) {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(d.setDate(diff));
}

function formatClock(val) {
  if (!val) return "--:--";
  const str = String(val);
  const match = str.match(/(?:T|\s)?(\d{2}:\d{2}(?::\d{2})?)/);
  if (match) return match[1].slice(0, 8);
  const d = new Date(val);
  return Number.isNaN(d.getTime()) ? str : d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(val) {
  const d = new Date(String(val).slice(0, 10) + "T00:00:00");
  if (Number.isNaN(d.getTime())) return String(val || "—");
  return d.toLocaleDateString("vi-VN", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric" });
}

function formatDuration(minutes) {
  const safe = Math.max(0, Number(minutes) || 0);
  const h = Math.floor(safe / 60);
  const m = safe % 60;
  if (h === 0) return `${m} phút`;
  if (m === 0) return `${h} giờ`;
  return `${h} giờ ${m} phút`;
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

export default function AttendancePage() {
  const { user } = useAuth();
  const currentUid = user?.employeeId || user?.id;

  const [now, setNow] = useState(() => new Date());
  const [shifts, setShifts] = useState([]);
  const [records, setRecords] = useState([]);
  const [myExplanations, setMyExplanations] = useState([]);
  const [config, setConfig] = useState({
    store_latitude: 10.7769,
    store_longitude: 106.7009,
    allowed_radius_meters: 200,
    check_in_window_minutes: 15,
  });
  const [selectedShiftId, setSelectedShiftId] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [locationStatus, setLocationStatus] = useState("checking");
  const [locationCoords, setLocationCoords] = useState(null);
  const [locationDistance, setLocationDistance] = useState(null);
  const [locationError, setLocationError] = useState("");

  // Tab khối lịch sử: "history" (Lịch sử chấm công) | "explanations" (Giải trình của tôi)
  const [historySectionTab, setHistorySectionTab] = useState("history");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecordDetail, setSelectedRecordDetail] = useState(null);
  const [selectedRecordHistory, setSelectedRecordHistory] = useState([]);

  // Modal tạo giải trình & xem chi tiết giải trình
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [explanationForm, setExplanationForm] = useState({
    shiftId: "",
    proposedIn: "",
    proposedOut: "",
    reason: "",
  });
  const [explanationError, setExplanationError] = useState("");
  const [submittingExplanation, setSubmittingExplanation] = useState(false);
  const [selectedExplanationDetail, setSelectedExplanationDetail] = useState(null);

  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = setTimeout(() => setToast(null), 4000);
  }, []);

  // Định vị sơ bộ
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationStatus("unsupported");
      setLocationError("Trình duyệt không hỗ trợ định vị GPS.");
      return;
    }
    setLocationStatus("checking");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
        };
        setLocationCoords(coords);
        const geo = checkLocationWithinRadius(coords, config);
        setLocationDistance(geo.distance_meters);
        if (geo.allowed) {
          setLocationStatus("in_area");
          setLocationError("");
        } else {
          setLocationStatus("out_of_area");
          setLocationError("Bạn đang ở ngoài khu vực cho phép.");
        }
      },
      (err) => {
        setLocationStatus("denied");
        if (err.code === 1) {
          setLocationError("Bạn chưa bật quyền vị trí. Vui lòng cấp quyền trong cài đặt trình duyệt để chấm công.");
        } else {
          setLocationError("Không lấy được vị trí hiện tại. Hãy kiểm tra GPS hoặc kết nối mạng.");
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  }, [config]);

  // Tải dữ liệu ca hôm nay, lịch sử và giải trình
  const loadData = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    try {
      const todayIso = toIsoDate(new Date());
      const mondayIso = toIsoDate(getMonday(new Date()));
      const [schedRes, attRes, cfgRes] = await Promise.all([
        getMySchedule({ week_start: mondayIso, view: "official", employeeId: currentUid, currentUserId: currentUid }),
        getAttendance(),
        getAttendanceConfig(),
      ]);

      if (cfgRes) setConfig(cfgRes);

      // Ca Official hôm nay
      const rawShifts = schedRes?.shifts || schedRes?.data?.shifts || [];
      const todayShifts = rawShifts
        .filter((s) => toIsoDate(s.date) === todayIso && s.is_official !== false)
        .map((s) => ({
          id: s.id,
          date: toIsoDate(s.date),
          shiftName: s.shift_name || s.shiftName || "Ca làm việc",
          startTime: (s.start_time || s.startTime || "00:00").slice(0, 5),
          endTime: (s.end_time || s.endTime || "00:00").slice(0, 5),
          roleTag: s.role_tag || s.roleTag || "Nhân viên",
        }));
      setShifts(todayShifts);

      // Lịch sử chấm công của chính mình
      const rawRecords = Array.isArray(attRes) ? attRes : attRes?.records || attRes?.data || [];
      const myRecords = rawRecords.filter((r) => {
        const rEmail = r.employee_email || r.employee?.email;
        const rId = r.employee_id || r.employeeId || r.employee?.id;
        if (rEmail && user?.email && rEmail.toLowerCase() === user.email.toLowerCase()) return true;
        if (rId && currentUid && String(rId) === String(currentUid)) return true;
        return false;
      });
      setRecords(myRecords);

      // Giải trình của chính mình
      const exps = listMyExplanations();
      setMyExplanations(exps);
    } catch (err) {
      showToast("error", err.message || "Không thể tải dữ liệu chấm công.");
    } finally {
      setLoading(false);
    }
  }, [currentUid, user?.email, showToast]);

  useEffect(() => {
    loadData(true);
    requestLocation();
    const clockTimer = setInterval(() => setNow(new Date()), 1000);
    const unsub = subscribeAttendance(() => loadData(false));
    return () => {
      clearInterval(clockTimer);
      if (typeof unsub === "function") unsub();
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, [loadData, requestLocation]);

  useEffect(() => {
    if (shifts.length > 0 && !shifts.some((s) => String(s.id) === String(selectedShiftId))) {
      setSelectedShiftId(String(shifts[0].id));
    }
  }, [shifts, selectedShiftId]);

  const selectedShift = useMemo(
    () => shifts.find((s) => String(s.id) === String(selectedShiftId)) || shifts[0] || null,
    [shifts, selectedShiftId],
  );

  const selectedShiftRecord = useMemo(
    () => (selectedShift ? records.find((r) => String(r.shift_id || r.shift?.id) === String(selectedShift.id)) : null),
    [records, selectedShift],
  );

  const shiftColors = useMemo(
    () => getShiftColors(selectedShift?.shiftName),
    [selectedShift],
  );

  // Kiểm tra khung giờ check-in
  const windowCheck = useMemo(() => {
    if (!selectedShift) return { canCheckIn: false, note: "" };
    const windowMinutes = config.check_in_window_minutes || 15;
    const [startH, startM] = selectedShift.startTime.split(":").map(Number);
    const [endH, endM] = selectedShift.endTime.split(":").map(Number);
    const startObj = new Date(now);
    startObj.setHours(startH, startM, 0, 0);
    const endObj = new Date(now);
    endObj.setHours(endH, endM, 0, 0);
    if (endObj <= startObj) endObj.setDate(endObj.getDate() + 1);

    const openTime = new Date(startObj.getTime() - windowMinutes * 60000);
    const openTimeStr = openTime.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });

    if (now < openTime) {
      return { canCheckIn: false, note: `Check-in mở lúc ${openTimeStr} (${windowMinutes} phút trước ca).` };
    }
    if (now > endObj) {
      return { canCheckIn: false, note: "Ca làm việc đã kết thúc." };
    }
    return { canCheckIn: true, note: "Đang trong khung giờ cho phép check-in." };
  }, [selectedShift, config.check_in_window_minutes, now]);

  const isCheckedIn = Boolean(selectedShiftRecord?.check_in_at);
  const isCheckedOut = Boolean(selectedShiftRecord?.check_out_at);

  const buttonAction = useMemo(() => {
    if (!selectedShift) return { label: "Không có ca", disabled: true, mode: "none" };
    if (isCheckedOut) {
      const dur = selectedShiftRecord.total_working_minutes
        ? formatDuration(selectedShiftRecord.total_working_minutes)
        : "";
      return { label: `Đã hoàn tất ca (${dur})`, disabled: true, mode: "done" };
    }
    if (isCheckedIn) {
      return { label: "Check-out", disabled: false, mode: "checkout" };
    }
    return {
      label: "Check-in",
      disabled: !windowCheck.canCheckIn,
      mode: "checkin",
    };
  }, [selectedShift, isCheckedIn, isCheckedOut, selectedShiftRecord, windowCheck]);

  // Thực hiện Check-in / Check-out
  const handleAction = async () => {
    if (buttonAction.disabled || busy || !selectedShift) return;
    setBusy(true);
    try {
      let posCoords = locationCoords;
      if (!posCoords && navigator.geolocation) {
        try {
          posCoords = await new Promise((res, rej) => {
            navigator.geolocation.getCurrentPosition(
              (p) => res({ latitude: p.coords.latitude, longitude: p.coords.longitude, accuracy: p.coords.accuracy }),
              rej,
              { enableHighAccuracy: true, timeout: 8000 },
            );
          });
          setLocationCoords(posCoords);
        } catch {
          // ignore
        }
      }

      const payload = {
        shift_id: selectedShift.id,
        latitude: posCoords?.latitude,
        longitude: posCoords?.longitude,
        accuracy: posCoords?.accuracy,
        location: posCoords,
      };

      const res = buttonAction.mode === "checkout" ? await checkOut(payload) : await checkIn(payload);

      if (res && res.ok === false) {
        if (res.code === "OUT_OF_AREA") {
          showToast("error", "Bạn đang ở ngoài khu vực cho phép.");
        } else if (res.code === "OUT_OF_TIME_WINDOW") {
          showToast("error", res.message || windowCheck.note);
        } else if (res.code === "NO_SHIFT") {
          showToast("error", "Hôm nay bạn không có ca làm việc.");
        } else {
          showToast("error", res.message || "Không thể thực hiện chấm công.");
        }
        return;
      }

      const sTime = res?.serverTime || formatClock(new Date());
      const wMinutes = res?.workedMinutes;
      await loadData(false);

      if (buttonAction.mode === "checkout") {
        setConfirmModal({
          title: "Check-out thành công",
          message: `Check-out thành công lúc ${sTime}.`,
          duration: wMinutes ? formatDuration(wMinutes) : null,
        });
        showToast("success", `Check-out thành công lúc ${sTime}.`);
      } else {
        setConfirmModal({
          title: "Check-in thành công",
          message: `Check-in thành công lúc ${sTime}.`,
        });
        showToast("success", `Check-in thành công lúc ${sTime}.`);
      }
    } catch (err) {
      showToast("error", err.message || "Lỗi kết nối khi chấm công.");
    } finally {
      setBusy(false);
    }
  };

  // Ca đủ điều kiện giải trình (Missing-Checkout hoặc Absent đã qua)
  const eligibleShiftsForExplanation = useMemo(() => {
    return records.filter((r) => {
      const rawSt = String(r.status || "").toLowerCase();
      const isMissingCheckout = rawSt === "missing_checkout" || rawSt === "missing_check_out";
      const isAbsent = rawSt === "absent" || (!r.checkIn && !r.check_in_at);
      if (!isMissingCheckout && !isAbsent) return false;
      if (r.locked) return false;
      const hasPending = myExplanations.some(
        (e) => (e.shiftId === r.shift_id || e.attendanceId === r.id) && e.status === "pending",
      );
      return !hasPending;
    });
  }, [records, myExplanations]);

  // Mở modal tạo giải trình
  const handleOpenCreateExplanation = (preselectedRow = null) => {
    const target = preselectedRow || eligibleShiftsForExplanation[0] || null;
    if (target) {
      const rawSt = String(target.status || "").toLowerCase();
      const isAbsent = rawSt === "absent" || (!target.checkIn && !target.check_in_at);
      const preIn = target.check_in_at ? formatClock(target.check_in_at) : (target.shift?.start_time || "08:00");
      const preOut = target.shift?.end_time || "16:30";
      setExplanationForm({
        shiftId: target.id || target.shift_id,
        proposedIn: isAbsent ? "08:00" : preIn,
        proposedOut: preOut,
        reason: "",
      });
    } else {
      setExplanationForm({ shiftId: "", proposedIn: "08:00", proposedOut: "16:30", reason: "" });
    }
    setExplanationError("");
    setCreateModalOpen(true);
  };

  // Gửi giải trình
  const handleSubmitExplanation = async () => {
    if (!explanationForm.shiftId) {
      setExplanationError("Vui lòng chọn ca cần giải trình.");
      return;
    }
    if (!explanationForm.reason.trim()) {
      setExplanationError("Vui lòng nhập lý do giải trình.");
      return;
    }
    setSubmittingExplanation(true);
    setExplanationError("");
    try {
      const res = submitExplanation({
        shiftId: explanationForm.shiftId,
        proposedIn: explanationForm.proposedIn,
        proposedOut: explanationForm.proposedOut,
        reason: explanationForm.reason.trim(),
      });
      if (res && res.ok === false) {
        setExplanationError(res.message || "Không thể gửi giải trình.");
        return;
      }
      showToast("success", "Đã gửi giải trình, chờ Quản lý duyệt.");
      setCreateModalOpen(false);
      await loadData(false);
      setHistorySectionTab("explanations");
    } catch (err) {
      setExplanationError(err.message || "Lỗi khi gửi giải trình.");
    } finally {
      setSubmittingExplanation(false);
    }
  };

  // Hủy giải trình
  const handleCancelExplanation = (expId) => {
    const res = cancelExplanation(expId);
    if (res && res.ok === false) {
      showToast("error", res.message || "Không thể hủy giải trình.");
      return;
    }
    showToast("success", "Đã hủy đơn giải trình.");
    loadData(false);
  };

  // Mở modal chi tiết bản ghi kèm lịch sử điều chỉnh (US26)
  const handleOpenRecordDetail = (row) => {
    setSelectedRecordDetail(row);
    if (row.id) {
      const hist = getAttendanceRecordHistory(row.id);
      setSelectedRecordHistory(hist);
    } else {
      setSelectedRecordHistory([]);
    }
  };

  // ---------------------------------------------------------------------------
  // 1. DẢI 4 THẺ THỐNG KÊ (STATSTRIP) CHUẨN DESIGN SYSTEM "LỊCH CỦA TÔI"
  // ---------------------------------------------------------------------------
  const statItems = useMemo(() => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthName = `Tháng ${currentMonth + 1}/${currentYear}`;

    let totalMonthMinutes = 0;
    let countedShifts = 0;
    let completedShifts = 0;
    let onTimeShifts = 0;
    let lateCount = 0;

    records.forEach((r) => {
      const d = new Date(r.shift?.date || r.check_in_at || "");
      if (d.getMonth() === currentMonth && d.getFullYear() === currentYear) {
        const mins = Number(r.total_working_minutes) || Number(r.workedMinutes) || 0;
        if (mins > 0) {
          totalMonthMinutes += mins;
          countedShifts += 1;
        }
        const s = String(r.status || "").toLowerCase();
        if (["completed", "checked_out", "on_time", "late", "early_departure"].includes(s) || (r.check_out_at && r.check_in_at)) {
          completedShifts += 1;
          if (s === "on_time" || s === "completed" || (s === "checked_out" && !r.late_minutes && !r.early_minutes)) {
            onTimeShifts += 1;
          }
          if (s === "late" || (r.late_minutes && r.late_minutes > 0)) {
            lateCount += 1;
          }
        }
      }
    });

    const totalHours = (totalMonthMinutes / 60).toFixed(1);
    const latePct = completedShifts > 0 ? Math.round((lateCount / completedShifts) * 100) : 0;
    const pendingExplanations = myExplanations.filter((e) => e.status === "pending");
    const approvedExplanations = myExplanations.filter((e) => e.status === "approved");

    return [
      {
        key: "total-hours",
        label: "Tổng giờ làm tháng này",
        value: `${totalHours} giờ`,
        note: monthName,
        dot: "#2B9FCF",
        icon: <Clock className="w-4 h-4 text-[#0F172A]" />,
        footer: (
          <>
            <span>Số ca đã tính:</span>
            <span className="font-semibold text-[#0F172A] tabular-nums">{countedShifts} ca</span>
          </>
        ),
      },
      {
        key: "completed-shifts",
        label: "Số ca đã làm",
        value: `${completedShifts} ca`,
        note: "Ca đã kết thúc",
        dot: "#2A9D8F",
        icon: <CheckCircle2 className="w-4 h-4 text-[#0F172A]" />,
        footer: (
          <>
            <span>Đúng giờ:</span>
            <span className="font-semibold text-emerald-700 tabular-nums">{onTimeShifts} ca</span>
          </>
        ),
      },
      {
        key: "late-count",
        label: "Số lần đi trễ",
        value: `${lateCount} lần`,
        note: "Trong tháng này",
        dot: "#E76F51",
        icon: <AlertCircle className="w-4 h-4 text-[#0F172A]" />,
        footer: (
          <>
            <span>Tỷ lệ:</span>
            <span className="font-semibold text-[#0F172A] tabular-nums">{latePct}%</span>
          </>
        ),
      },
      {
        key: "pending-explanations",
        label: "Giải trình đang chờ",
        value: `${pendingExplanations.length} đơn`,
        note: "Đang chờ Quản lý",
        dot: "#F4A261",
        icon: <FileText className="w-4 h-4 text-[#0F172A]" />,
        footer: (
          <>
            <span>Đã duyệt:</span>
            <span className="font-semibold text-emerald-700 tabular-nums">{approvedExplanations.length} đơn</span>
          </>
        ),
      },
    ];
  }, [records, myExplanations]);

  // Bộ lọc lịch sử
  const filteredRecords = useMemo(() => {
    const today = new Date();
    const currentMonth = today.getMonth();
    const currentYear = today.getFullYear();
    const weekMonday = getMonday(today);
    const nextSunday = new Date(weekMonday);
    nextSunday.setDate(weekMonday.getDate() + 6);
    nextSunday.setHours(23, 59, 59, 999);

    return records.filter((r) => {
      const rDate = new Date(String(r.shift?.date || r.check_in_at).slice(0, 10) + "T00:00:00");
      if (activeTab === "month") {
        if (rDate.getMonth() !== currentMonth || rDate.getFullYear() !== currentYear) return false;
      } else if (activeTab === "week") {
        if (rDate < weekMonday || rDate > nextSunday) return false;
      }

      if (searchQuery.trim()) {
        const q = stripAccents(searchQuery);
        const shiftName = stripAccents(r.shift?.shift_name || r.shiftName || "");
        const dateStr = formatDate(r.shift?.date || r.check_in_at);
        const statusText = stripAccents(STATUS_MAP[r.status]?.label || r.status || "");
        if (!shiftName.includes(q) && !stripAccents(dateStr).includes(q) && !statusText.includes(q)) {
          return false;
        }
      }
      return true;
    });
  }, [records, activeTab, searchQuery]);

  // Bộ lọc danh sách giải trình
  const filteredExplanations = useMemo(() => {
    if (!searchQuery.trim()) return myExplanations;
    const q = stripAccents(searchQuery);
    return myExplanations.filter((e) => {
      const dateStr = formatDate(e.date);
      const name = stripAccents(e.shiftName || "");
      const reason = stripAccents(e.reason || "");
      return name.includes(q) || stripAccents(dateStr).includes(q) || reason.includes(q);
    });
  }, [myExplanations, searchQuery]);

  // Cột bảng Lịch sử chấm công (kèm nút Giải trình nếu đủ điều kiện)
  const columns = useMemo(
    () => [
      {
        key: "date",
        label: "Ngày",
        width: "20%",
        align: "left",
        render: (row) => (
          <span className="font-semibold text-slate-900 whitespace-nowrap">
            {formatDate(row.shift?.date || row.check_in_at)}
          </span>
        ),
      },
      {
        key: "shift",
        label: "Ca làm việc",
        width: "22%",
        align: "left",
        render: (row) => {
          const sName = row.shift?.shift_name || row.shiftName || "Ca làm việc";
          const sColors = getShiftColors(sName);
          const sStart = row.shift?.start_time || row.startTime || "--:--";
          const sEnd = row.shift?.end_time || row.endTime || "--:--";
          return (
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: sColors.border }} />
              <div>
                <span className="font-medium text-slate-800">{sName}</span>
                <span className="block text-[12px] text-slate-500 tabular-nums">
                  {sStart} – {sEnd}
                </span>
              </div>
            </div>
          );
        },
      },
      {
        key: "check_in",
        label: "Giờ vào",
        width: "15%",
        align: "left",
        render: (row) => (
          <div>
            <span className="font-medium text-slate-800 tabular-nums">{formatClock(row.check_in_at)}</span>
            {row.late_minutes > 0 && (
              <span className="block text-[11px] font-medium text-amber-600">Trễ {row.late_minutes} phút</span>
            )}
          </div>
        ),
      },
      {
        key: "check_out",
        label: "Giờ ra",
        width: "15%",
        align: "left",
        render: (row) => (
          <div>
            <span className="font-medium text-slate-800 tabular-nums">
              {row.check_out_at ? formatClock(row.check_out_at) : "—"}
            </span>
            {row.early_minutes > 0 && (
              <span className="block text-[11px] font-medium text-amber-600">Sớm {row.early_minutes} phút</span>
            )}
          </div>
        ),
      },
      {
        key: "duration",
        label: "Thời lượng",
        width: "12%",
        align: "left",
        render: (row) => {
          const mins = row.total_working_minutes;
          if (mins == null) return <span className="text-slate-400">—</span>;
          const hrs = (mins / 60).toFixed(1);
          return <span className="font-medium text-slate-800 tabular-nums">{hrs} giờ</span>;
        },
      },
      {
        key: "status",
        label: "Trạng thái",
        width: "16%",
        align: "center",
        render: (row) => {
          const st = STATUS_MAP[row.status] || { label: row.status || "Chưa rõ", tone: "neutral" };
          const isMissingCheckout = row.status === "missing_checkout" || row.status === "missing_check_out";
          return (
            <div className="flex flex-col items-center gap-0.5">
              <div className="flex items-center gap-1">
                <StatusBadge tone={st.tone}>{st.label}</StatusBadge>
                {row.adjusted && (
                  <span className="rounded bg-amber-50 px-1 py-0.5 text-[10.5px] font-medium text-amber-700 border border-amber-200">
                    Đã chỉnh sửa
                  </span>
                )}
              </div>
              {isMissingCheckout && (
                <span className="text-[10.5px] text-rose-600 font-normal leading-tight text-center">
                  Chưa được tính giờ cho đến khi Quản lý điều chỉnh
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: "actions",
        label: "",
        width: "10%",
        align: "right",
        render: (row) => {
          const isEligible = eligibleShiftsForExplanation.some((e) => e.id === row.id);
          if (!isEligible) return null;
          return (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenCreateExplanation(row);
              }}
              className="text-[12px] h-7 px-2 cursor-pointer"
            >
              Giải trình
            </Button>
          );
        },
      },
    ],
    [eligibleShiftsForExplanation], // eslint-disable-line react-hooks/exhaustive-deps
  );

  // Cột bảng Giải trình của tôi
  const explanationColumns = useMemo(
    () => [
      {
        key: "shift",
        label: "Ca giải trình",
        width: "24%",
        align: "left",
        render: (row) => (
          <div>
            <span className="font-semibold text-slate-900 block">{formatDate(row.date)}</span>
            <span className="text-[12.5px] text-slate-600">Ca {row.shiftName} ({row.scheduled})</span>
          </div>
        ),
      },
      {
        key: "issueType",
        label: "Sự cố",
        width: "16%",
        align: "left",
        render: (row) => (
          <span className="font-medium text-slate-800">
            {row.issueType === "missing_checkin" ? "Quên check-in" : "Quên check-out"}
          </span>
        ),
      },
      {
        key: "proposed",
        label: "Giờ đề nghị",
        width: "16%",
        align: "left",
        render: (row) => (
          <span className="tabular-nums font-semibold text-[#0F172A]">
            {row.proposedIn} – {row.proposedOut}
          </span>
        ),
      },
      {
        key: "reason",
        label: "Lý do",
        width: "22%",
        align: "left",
        render: (row) => (
          <p className="line-clamp-2 text-[13px] text-slate-700" title={row.reason}>
            {row.reason}
          </p>
        ),
      },
      {
        key: "createdAt",
        label: "Thời gian gửi",
        width: "14%",
        align: "left",
        render: (row) => (
          <span className="text-[12.5px] text-slate-500 tabular-nums">
            {new Date(row.createdAt).toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" })}{" "}
            {new Date(row.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}
          </span>
        ),
      },
      {
        key: "status",
        label: "Trạng thái",
        width: "18%",
        align: "center",
        render: (row) => {
          const tone =
            row.status === "approved"
              ? "success"
              : row.status === "rejected"
              ? "error"
              : row.status === "cancelled"
              ? "neutral"
              : "warning";
          const label =
            row.status === "approved"
              ? "Đã duyệt"
              : row.status === "rejected"
              ? "Bị từ chối"
              : row.status === "cancelled"
              ? "Đã hủy"
              : "Chờ duyệt";
          return (
            <div className="flex flex-col items-center gap-0.5">
              <StatusBadge tone={tone}>{label}</StatusBadge>
              {row.status === "rejected" && row.rejectReason && (
                <span className="text-[11px] text-rose-600 line-clamp-2 text-center" title={row.rejectReason}>
                  Lý do: {row.rejectReason}
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: "action",
        label: "",
        width: "10%",
        align: "right",
        render: (row) => {
          if (row.status !== "pending") return null;
          return (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                handleCancelExplanation(row.id);
              }}
              className="text-[12px] h-7 px-2 text-rose-700 border-rose-200 hover:bg-rose-50"
            >
              Hủy
            </Button>
          );
        },
      },
    ],
    [], // eslint-disable-line react-hooks/exhaustive-deps
  );

  const totalSummary = useMemo(() => {
    let totalMinutes = 0;
    filteredRecords.forEach((r) => {
      totalMinutes += Number(r.total_working_minutes) || 0;
    });
    return {
      count: filteredRecords.length,
      hours: (totalMinutes / 60).toFixed(1),
    };
  }, [filteredRecords]);

  // Tìm ca đang chọn trong modal tạo giải trình để suy ra loại sự cố
  const selectedModalShift = useMemo(() => {
    return eligibleShiftsForExplanation.find((s) => (s.id || s.shift_id) === explanationForm.shiftId) || null;
  }, [eligibleShiftsForExplanation, explanationForm.shiftId]);

  const modalIssueType = useMemo(() => {
    if (!selectedModalShift) return "Quên check-out";
    const rawSt = String(selectedModalShift.status || "").toLowerCase();
    return rawSt === "absent" || (!selectedModalShift.checkIn && !selectedModalShift.check_in_at)
      ? "Quên check-in"
      : "Quên check-out";
  }, [selectedModalShift]);

  return (
    <div className={STAFF_LAYOUT.blockGap}>
      {/* 1. PAGEHEADER CHUẨN STAFF KÈM NÚT "GỬI GIẢI TRÌNH" */}
      <PageHeader
        breadcrumb={["Cá nhân", "Chấm công"]}
        icon="clipboardCheck"
        title="Chấm công"
        description="Chấm công vào, ra theo ca được giao và xem lịch sử giờ làm của bạn."
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              icon={<Plus className="h-4 w-4" />}
              onClick={() => handleOpenCreateExplanation()}
              disabled={loading || busy}
            >
              Gửi giải trình
            </Button>
            <Button
              variant="outline"
              size="sm"
              icon={<RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />}
              onClick={() => {
                loadData(true);
                requestLocation();
              }}
              disabled={loading || busy}
            >
              Làm mới
            </Button>
          </div>
        }
      />

      {/* TOAST THÔNG BÁO TỨC THÌ */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[14px] shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : toast.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : toast.type === "error" ? (
            <X className="h-4 w-4 text-rose-600 shrink-0" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
            aria-label="Đóng thông báo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. DẢI 4 THẺ THỐNG KÊ (STATSTRIP) DÙNG ĐÚNG COMPONENT CỦA "LỊCH CỦA TÔI" */}
      {statItems && <StatStrip items={statItems} />}

      {/* 3. KHỐI CHẤM CÔNG HÔM NAY (US24) */}
      <PageCard className="min-w-0">
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#CBE3F0] text-[#0F172A]">
                <Clock className="h-5 w-5" />
              </span>
              <div>
                <h2 className="text-[16px] font-bold text-[#0F172A]">Bàn chấm công trực tiếp</h2>
                <p className="text-[13px] text-slate-500">Ghi nhận giờ vào và ra ca làm việc qua định vị cửa hàng.</p>
              </div>
            </div>
            {selectedShift && (
              <StatusBadge
                tone={
                  isCheckedOut
                    ? "neutral"
                    : isCheckedIn
                    ? "info"
                    : windowCheck.canCheckIn
                    ? "warning"
                    : "neutral"
                }
              >
                {isCheckedOut
                  ? "Đã hoàn tất"
                  : isCheckedIn
                  ? "Đang trong ca"
                  : windowCheck.canCheckIn
                  ? "Sẵn sàng check-in"
                  : "Chưa đến giờ"}
              </StatusBadge>
            )}
          </div>

          {loading ? (
            <div className="flex min-h-40 items-center justify-center gap-2 text-[14px] text-slate-500">
              <LoaderCircle className="h-5 w-5 animate-spin text-[#0F172A]" /> Đang tải dữ liệu ca...
            </div>
          ) : shifts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center">
              <Calendar className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 font-semibold text-slate-700 text-[15px]">Hôm nay bạn không có ca làm việc</p>
              <p className="mt-0.5 text-[13px] text-slate-500">Chỉ những ca Official được phân công mới cần chấm công.</p>
            </div>
          ) : (
            <div className="grid gap-5 lg:grid-cols-2">
              {/* CỘT TRÁI: ĐỒNG HỒ & THẺ CA */}
              <div className="space-y-3.5">
                <div className="rounded-xl border border-slate-200/90 bg-[#F8FAFC] p-4 text-center">
                  <p className="text-[12.5px] font-medium text-slate-500 capitalize">
                    {now.toLocaleDateString("vi-VN", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric" })}
                  </p>
                  <p className="mt-0.5 text-[32px] font-bold text-[#0F172A] tabular-nums tracking-tight">
                    {now.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                  </p>
                </div>

                {shifts.length > 1 && (
                  <div>
                    <label className="block text-[13px] font-medium text-slate-700 mb-1">Chọn ca cần chấm công:</label>
                    <select
                      value={selectedShiftId}
                      onChange={(e) => setSelectedShiftId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] font-medium text-slate-800 outline-none focus:border-[#0F172A]"
                    >
                      {shifts.map((s) => (
                        <option key={s.id} value={s.id}>
                          Ca {s.shiftName} ({s.startTime} – {s.endTime}) · {s.roleTag}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selectedShift && (
                  <div
                    className="rounded-xl p-4 border"
                    style={{
                      borderLeft: `4px solid ${shiftColors.border}`,
                      backgroundColor: shiftColors.bg,
                    }}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[12px] font-semibold text-slate-500">CA ĐƯỢC PHÂN CÔNG HÔM NAY</span>
                        <h3 className="text-[17px] font-bold text-slate-900 mt-0.5">Ca {selectedShift.shiftName}</h3>
                        <p className="text-[13px] font-medium text-slate-700">{selectedShift.roleTag}</p>
                      </div>
                      <span className="rounded-md bg-white/90 px-2.5 py-1 text-[13px] font-semibold text-slate-800 border border-slate-200/60 tabular-nums">
                        {selectedShift.startTime} – {selectedShift.endTime}
                      </span>
                    </div>

                    {selectedShiftRecord && (
                      <div className="mt-3 pt-2.5 border-t border-slate-200/60 flex flex-wrap gap-4 text-[12.5px] text-slate-700">
                        <span>
                          Check-in: <strong className="text-slate-900">{formatClock(selectedShiftRecord.check_in_at)}</strong>
                        </span>
                        {selectedShiftRecord.check_out_at && (
                          <span>
                            Check-out: <strong className="text-slate-900">{formatClock(selectedShiftRecord.check_out_at)}</strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* CỘT PHẢI: TRẠNG THÁI VỊ TRÍ & NÚT LỚN DUY NHẤT */}
              <div className="flex flex-col justify-between space-y-4 rounded-xl border border-slate-200/90 bg-white p-4">
                <div className="space-y-2">
                  <div className="flex items-start gap-2.5 rounded-xl border border-[#D9E8F5] bg-[#F4F7F9] p-3 text-[13px] text-[#0F172A]">
                    <MapPin className="h-4 w-4 text-[#0F172A] shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="font-semibold">
                        {locationStatus === "checking"
                          ? "Đang xác định vị trí…"
                          : locationStatus === "in_area"
                          ? `Đang ở trong khu vực cho phép ${locationDistance != null ? `(cách tiệm ${locationDistance} m)` : ""}`
                          : locationStatus === "out_of_area"
                          ? `Đang ở ngoài khu vực cho phép ${locationDistance != null ? `(cách tiệm ${locationDistance} m)` : ""}`
                          : "Chưa bật quyền vị trí"}
                      </p>
                      {locationError && <p className="text-[12px] text-rose-600 leading-normal">{locationError}</p>}
                      <p className="text-[11.5px] text-slate-500">
                        Bán kính hợp lệ: {config.allowed_radius_meters || 200} m quanh cửa hàng.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-[12.5px] text-slate-500 px-1">
                    <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
                    <span>Hệ thống chỉ gửi vị trí khi bạn bấm chấm công để xác minh.</span>
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <Button
                    variant="primary"
                    size="lg"
                    className="w-full h-12 text-[15px] font-semibold flex items-center justify-center gap-2"
                    disabled={buttonAction.disabled || busy}
                    onClick={handleAction}
                  >
                    {busy ? (
                      <LoaderCircle className="h-5 w-5 animate-spin" />
                    ) : buttonAction.mode === "checkout" ? (
                      <LogOut className="h-5 w-5" />
                    ) : buttonAction.mode === "checkin" ? (
                      <LogIn className="h-5 w-5" />
                    ) : (
                      <CheckCircle2 className="h-5 w-5" />
                    )}
                    {busy ? "Đang xử lý…" : buttonAction.label}
                  </Button>

                  <p className="text-center text-[12px] text-slate-500">
                    {buttonAction.mode === "checkin" && !windowCheck.canCheckIn
                      ? windowCheck.note
                      : buttonAction.mode === "checkin"
                      ? "Bấm để ghi nhận giờ vào ca của bạn."
                      : buttonAction.mode === "checkout"
                      ? "Bấm để ghi nhận giờ ra và hoàn thành ca."
                      : "Ca làm việc đã được chấm công đầy đủ."}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </PageCard>

      {/* 4. KHỐI LỊCH SỬ CHẤM CÔNG & GIẢI TRÌNH CỦA TÔI */}
      <PageCard className="min-w-0 space-y-4">
        {/* TABS CHUYỂN ĐỔI: Lịch sử chấm công | Giải trình của tôi */}
        <div className="border-b border-slate-100 pb-3">
          <StatusTabs
            tabs={[
              { id: "history", label: "Lịch sử chấm công" },
              { id: "explanations", label: `Giải trình của tôi (${myExplanations.length})` },
            ]}
            value={historySectionTab}
            onChange={setHistorySectionTab}
          />
        </div>

        {/* BẢNG 1: LỊCH SỬ CHẤM CÔNG */}
        {historySectionTab === "history" && (
          <div className="space-y-3">
            {/* Thanh lọc theo thời gian & Ô tìm kiếm */}
            <div className="space-y-3 min-w-0 w-full">
              <div className="w-full min-w-0 overflow-x-auto pb-1">
                <StatusTabs tabs={TIME_TABS} value={activeTab} onChange={setActiveTab} />
              </div>
              <div className="w-full min-w-0 pt-1 border-t border-slate-100">
                <div className="relative w-full">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Tìm theo ca, ngày, trạng thái..."
                    className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-[13.5px] outline-none focus:border-[#0F172A]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                      aria-label="Xóa tìm kiếm"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-[14px] text-slate-500">
                Chưa có lịch sử chấm công phù hợp.
              </div>
            ) : (
              <div className="space-y-3">
                <Table
                  variant="clean"
                  columns={columns}
                  rows={filteredRecords}
                  onRowClick={(row) => handleOpenRecordDetail(row)}
                  minWidth={740}
                  rowAriaLabel={(r) => `Xem chi tiết chấm công ca ${r.shift?.shift_name || r.shiftName}`}
                />
                <div className="flex flex-wrap items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[13.5px] font-semibold text-slate-800">
                  <span>Tổng cộng {totalSummary.count} ca:</span>
                  <span className="tabular-nums text-[#0F172A]">{totalSummary.hours} giờ công</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* BẢNG 2: GIẢI TRÌNH CỦA TÔI */}
        {historySectionTab === "explanations" && (
          <div className="space-y-3">
            <div className="w-full min-w-0">
              <div className="relative w-full">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm giải trình theo ca, ngày, lý do..."
                  className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-8 py-2 text-[13.5px] outline-none focus:border-[#0F172A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {filteredExplanations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-8 text-center text-[14px] text-slate-500">
                Chưa có đơn giải trình chấm công nào.
              </div>
            ) : (
              <Table
                variant="clean"
                columns={explanationColumns}
                rows={filteredExplanations}
                onRowClick={(row) => setSelectedExplanationDetail(row)}
                minWidth={740}
                rowAriaLabel={(r) => `Xem chi tiết giải trình ca ${r.shiftName}`}
              />
            )}
          </div>
        )}
      </PageCard>

      {/* 5. MODAL TẠO GIẢI TRÌNH CHẤM CÔNG (US24 Extension) */}
      <Modal
        open={createModalOpen}
        title="Gửi giải trình chấm công"
        onClose={() => !submittingExplanation && setCreateModalOpen(false)}
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-left text-[14px]">
          {eligibleShiftsForExplanation.length === 0 ? (
            <div className="py-4 text-center text-slate-500">
              <p className="font-medium text-slate-700">Không có ca nào đủ điều kiện gửi giải trình.</p>
              <p className="text-[12.5px] text-slate-500 mt-1">
                Chỉ những ca đã kết thúc có sự cố Quên check-in (Vắng mặt) hoặc Quên check-out mới được gửi giải trình.
              </p>
            </div>
          ) : (
            <>
              {/* Chọn ca */}
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">Ca cần giải trình:</label>
                <select
                  value={explanationForm.shiftId}
                  onChange={(e) => {
                    const sid = e.target.value;
                    const s = eligibleShiftsForExplanation.find((x) => (x.id || x.shift_id) === sid);
                    const rawSt = String(s?.status || "").toLowerCase();
                    const isAbsent = rawSt === "absent" || (!s?.checkIn && !s?.check_in_at);
                    const preIn = s?.check_in_at ? formatClock(s.check_in_at) : (s?.shift?.start_time || "08:00");
                    const preOut = s?.shift?.end_time || "16:30";
                    setExplanationForm({
                      ...explanationForm,
                      shiftId: sid,
                      proposedIn: isAbsent ? "08:00" : preIn,
                      proposedOut: preOut,
                    });
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] font-medium text-slate-800 outline-none focus:border-[#0F172A]"
                >
                  {eligibleShiftsForExplanation.map((s) => (
                    <option key={s.id || s.shift_id} value={s.id || s.shift_id}>
                      {formatDate(s.shift?.date || s.check_in_at)} - Ca {s.shift?.shift_name || s.shiftName} (
                      {s.shift?.start_time || s.startTime || "--:--"} – {s.shift?.end_time || s.endTime || "--:--"})
                    </option>
                  ))}
                </select>
              </div>

              {/* Loại sự cố (Tự động hiển thị) */}
              <div>
                <label className="block text-[13px] font-medium text-slate-700 mb-1">Loại sự cố:</label>
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[13.5px] font-semibold text-slate-800">
                  {modalIssueType}
                </div>
              </div>

              {/* Giờ đề nghị */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Giờ vào đề nghị:</label>
                  <input
                    type="time"
                    value={explanationForm.proposedIn}
                    disabled={modalIssueType === "Quên check-out"}
                    onChange={(e) => setExplanationForm({ ...explanationForm, proposedIn: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] font-medium text-slate-800 outline-none focus:border-[#0F172A] disabled:bg-slate-100 disabled:text-slate-500"
                  />
                  {modalIssueType === "Quên check-out" && (
                    <span className="text-[11px] text-slate-500 mt-0.5 block">Đã có giờ vào thực tế</span>
                  )}
                </div>

                <div>
                  <label className="block text-[13px] font-medium text-slate-700 mb-1">Giờ ra đề nghị:</label>
                  <input
                    type="time"
                    value={explanationForm.proposedOut}
                    onChange={(e) => setExplanationForm({ ...explanationForm, proposedOut: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] font-medium text-slate-800 outline-none focus:border-[#0F172A]"
                  />
                </div>
              </div>

              {/* Lý do giải trình */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[13px] font-medium text-slate-700">Lý do giải trình (bắt buộc):</label>
                  <span className="text-[11.5px] text-slate-400">{explanationForm.reason.length}/300</span>
                </div>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={explanationForm.reason}
                  onChange={(e) => setExplanationForm({ ...explanationForm, reason: e.target.value })}
                  placeholder="Ví dụ: điện thoại hết pin lúc tan ca, đã xác nhận với Quản lý ca..."
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-[13.5px] text-slate-800 outline-none focus:border-[#0F172A]"
                />
              </div>

              {explanationError && <p className="text-[13px] text-rose-600">{explanationError}</p>}

              <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-100">
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setCreateModalOpen(false)}
                  disabled={submittingExplanation}
                >
                  Hủy
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleSubmitExplanation}
                  loading={submittingExplanation}
                >
                  {submittingExplanation ? "Đang gửi…" : "Gửi giải trình"}
                </Button>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* 6. MODAL CHI TIẾT GIẢI TRÌNH (KHI BẤM DÒNG BẢNG GIẢI TRÌNH) */}
      <Modal
        open={Boolean(selectedExplanationDetail)}
        title="Chi tiết giải trình"
        onClose={() => setSelectedExplanationDetail(null)}
        maxWidth="max-w-md"
      >
        {selectedExplanationDetail && (
          <div className="space-y-4 text-left text-[13.5px]">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECF1]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#CBE3F0] text-[#0F172A]">
                  <FileText className="h-4 w-4" />
                </span>
                <span className="font-semibold text-[#0F172A]">Thông tin giải trình</span>
              </div>
              <StatusBadge
                tone={
                  selectedExplanationDetail.status === "approved"
                    ? "success"
                    : selectedExplanationDetail.status === "rejected"
                    ? "error"
                    : selectedExplanationDetail.status === "cancelled"
                    ? "neutral"
                    : "warning"
                }
              >
                {selectedExplanationDetail.status === "approved"
                  ? "Đã duyệt"
                  : selectedExplanationDetail.status === "rejected"
                  ? "Bị từ chối"
                  : selectedExplanationDetail.status === "cancelled"
                  ? "Đã hủy"
                  : "Chờ duyệt"}
              </StatusBadge>
            </div>

            <div className="space-y-2.5">
              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Ca làm việc</span>
                <span className="font-medium text-[#0F172A]">
                  {formatDate(selectedExplanationDetail.date)} · Ca {selectedExplanationDetail.shiftName}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Sự cố</span>
                <span className="font-medium text-[#0F172A]">
                  {selectedExplanationDetail.issueType === "missing_checkin" ? "Quên check-in" : "Quên check-out"}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Giờ đề nghị</span>
                <span className="font-bold text-[#0F172A] tabular-nums">
                  {selectedExplanationDetail.proposedIn} – {selectedExplanationDetail.proposedOut}
                </span>
              </div>

              <div className="py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500 block mb-1">Lý do giải trình</span>
                <p className="font-medium text-slate-800 bg-slate-50 rounded-lg p-2.5 text-[13px]">
                  “{selectedExplanationDetail.reason}”
                </p>
              </div>

              {/* Tiến trình xem xét */}
              <div className="pt-2">
                <span className="text-[12.5px] font-semibold text-slate-700 block mb-2">Tiến trình xử lý:</span>
                <div className="space-y-2 text-[12.5px] pl-3 border-l-2 border-slate-200">
                  <div>
                    <span className="font-medium text-slate-800 block">Đã gửi giải trình</span>
                    <span className="text-slate-500 tabular-nums">
                      {new Date(selectedExplanationDetail.createdAt).toLocaleString("vi-VN")}
                    </span>
                  </div>

                  {selectedExplanationDetail.status === "approved" && (
                    <div className="text-emerald-800">
                      <span className="font-semibold block">Quản lý đã phê duyệt</span>
                      <span>Giờ áp dụng: {selectedExplanationDetail.appliedIn} – {selectedExplanationDetail.appliedOut}</span>
                    </div>
                  )}

                  {selectedExplanationDetail.status === "rejected" && (
                    <div className="text-rose-800">
                      <span className="font-semibold block">Quản lý đã từ chối</span>
                      <span>Lý do: {selectedExplanationDetail.rejectReason || "Không đạt yêu cầu."}</span>
                    </div>
                  )}

                  {selectedExplanationDetail.status === "pending" && (
                    <div className="text-amber-700">
                      <span className="font-medium block">Đang chờ Quản lý xem xét và đối soát</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-2">
              <Button variant="primary" size="md" onClick={() => setSelectedExplanationDetail(null)} className="w-full">
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 7. MODAL CHI TIẾT BẢN GHI CHẤM CÔNG & KHU "ĐIỀU CHỈNH BỞI QUẢN LÝ" (US26) */}
      <Modal
        open={Boolean(selectedRecordDetail)}
        title="Chi tiết chấm công"
        onClose={() => setSelectedRecordDetail(null)}
        maxWidth="max-w-md"
      >
        {selectedRecordDetail && (
          <div className="space-y-4 text-left">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5ECF1]">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#CBE3F0] text-[#0F172A]">
                  <Clock className="h-4 w-4" />
                </span>
                <span className="text-[14px] font-semibold text-[#0F172A]">Thông tin ca</span>
              </div>
              <StatusBadge tone={STATUS_MAP[selectedRecordDetail.status]?.tone || "neutral"}>
                {STATUS_MAP[selectedRecordDetail.status]?.label || selectedRecordDetail.status}
              </StatusBadge>
            </div>

            <div className="space-y-2.5 text-[13.5px]">
              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Ngày làm</span>
                <span className="font-medium text-[#0F172A]">
                  {formatDate(selectedRecordDetail.shift?.date || selectedRecordDetail.check_in_at)}
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Ca làm việc</span>
                <span className="font-medium text-[#0F172A]">
                  Ca {selectedRecordDetail.shift?.shift_name || selectedRecordDetail.shiftName} (
                  {selectedRecordDetail.shift?.start_time || "--:--"} – {selectedRecordDetail.shift?.end_time || "--:--"})
                </span>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Giờ vào thực tế</span>
                <div className="text-right">
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {formatClock(selectedRecordDetail.check_in_at)}
                  </span>
                  {selectedRecordDetail.late_minutes > 0 && (
                    <span className="block text-[11px] text-amber-600 font-medium">
                      Trễ {selectedRecordDetail.late_minutes} phút
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Giờ ra thực tế</span>
                <div className="text-right">
                  <span className="font-medium text-[#0F172A] tabular-nums">
                    {selectedRecordDetail.check_out_at ? formatClock(selectedRecordDetail.check_out_at) : "—"}
                  </span>
                  {selectedRecordDetail.early_minutes > 0 && (
                    <span className="block text-[11px] text-amber-600 font-medium">
                      Về sớm {selectedRecordDetail.early_minutes} phút
                    </span>
                  )}
                </div>
              </div>

              <div className="flex justify-between py-1 border-b border-[#E5ECF1]">
                <span className="text-slate-500">Thời lượng làm việc</span>
                <span className="font-medium text-[#0F172A] tabular-nums">
                  {selectedRecordDetail.total_working_minutes
                    ? formatDuration(selectedRecordDetail.total_working_minutes)
                    : "—"}
                </span>
              </div>

              {/* KHU "ĐIỀU CHỈNH BỞI QUẢN LÝ" (US26) */}
              {selectedRecordDetail.adjusted && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 text-[13px]">
                    <Info className="h-4 w-4 text-amber-700" /> Điều chỉnh bởi Quản lý
                  </div>

                  {selectedRecordHistory.length > 0 ? (
                    <div className="space-y-2 pl-3 border-l-2 border-amber-300">
                      {selectedRecordHistory.map((item, idx) => (
                        <div key={idx} className="text-[12.5px] space-y-0.5">
                          <div className="flex justify-between text-amber-950 font-medium">
                            <span>Quản lý</span>
                            <span className="text-[11.5px] text-amber-700 tabular-nums">{item.at}</span>
                          </div>
                          <div className="text-amber-900">
                            Giờ vào: {item.inBefore || "—"} → <strong>{item.inAfter || "—"}</strong> · Giờ ra:{" "}
                            {item.outBefore || "—"} → <strong>{item.outAfter || "—"}</strong>
                          </div>
                          <p className="text-[12px] text-amber-800 italic">Lý do: {item.reason}</p>
                          {(item.source === "explanation" || item.explanationId) && (
                            <span className="inline-block rounded bg-amber-100 px-1.5 py-0.2 text-[10.5px] font-medium text-amber-800">
                              Theo giải trình của nhân viên
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[12.5px] text-amber-900">
                      <p>
                        Giờ gốc: {selectedRecordDetail.original_check_in || "--:--"} –{" "}
                        {selectedRecordDetail.original_check_out || "--:--"} → Giờ mới:{" "}
                        {formatClock(selectedRecordDetail.check_in_at)} – {formatClock(selectedRecordDetail.check_out_at)}
                      </p>
                      {selectedRecordDetail.adjust_reason && (
                        <p className="mt-1 text-amber-800 italic">Lý do: {selectedRecordDetail.adjust_reason}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button variant="primary" size="md" onClick={() => setSelectedRecordDetail(null)} className="w-full">
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* 8. MODAL XÁC NHẬN CHẤM CÔNG THÀNH CÔNG */}
      <Modal
        open={Boolean(confirmModal)}
        title={confirmModal?.title || "Thông báo chấm công"}
        onClose={() => setConfirmModal(null)}
        maxWidth="max-w-md"
      >
        {confirmModal && (
          <div className="text-center py-2 space-y-3">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h3 className="text-[16px] font-bold text-slate-900">{confirmModal.title}</h3>
            <p className="text-[14px] text-slate-600">{confirmModal.message}</p>
            {confirmModal.duration && (
              <p className="text-[13.5px] font-medium text-slate-700">
                Tổng thời gian làm việc: <strong className="text-slate-900">{confirmModal.duration}</strong>
              </p>
            )}
            <div className="pt-2">
              <Button variant="primary" size="md" onClick={() => setConfirmModal(null)} className="w-full">
                Đóng
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
