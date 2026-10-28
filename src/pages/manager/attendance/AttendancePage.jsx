// =============================================================================
// FILE NÀY LÀM GÌ: Màn hình Đối soát và Điều chỉnh Chấm công (Manager)
// Tầng: Trang giao diện (Page)
// Liên quan: US25 (Đối soát chấm công), US26 (Điều chỉnh chấm công)
// =============================================================================

import { useState, useEffect, useMemo } from "react";
import { AlertTriangle, CheckCircle2, Clock, UserX } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import Loading from "../../../components/Loading";
import ErrorMessage from "../../../components/ErrorMessage";
import AttendanceGrid from "../../../components/AttendanceGrid";
import Table from "../../../components/Table";
import {
  PageCard,
  StatStrip,
  PeriodControl,
  DateRangeInputs,
  SearchInput,
  ExportButton,
  Toolbar,
  Alert,
  Pagination,
  ATTENDANCE_TABS,
  roleLabel,
  inputClass,
} from "../../../components/PageKit";
import { usePagination } from "../../../hooks/usePagination";
import { getNow } from "../../../mocks/dateUtils";
import { getEmployeeOptions } from "../../../services/workHoursService";
import { getAttendanceRecords, subscribeAttendance } from "../../../services/attendanceService";
import AttendanceDetailModal from "./AttendanceModals";
import {
  STATUS_HEX,
  PERIOD_OPTIONS,
  fmtDate,
  pad,
  todayISO,
  matchStatusFilter,
  getAttendanceColumns,
} from "./attendanceHelpers";
import { exportAttendanceExcel } from "./exportAttendanceExcel";

const ATTENDANCE_ROLES = ["Shift_Leader", "Barista", "Cashier", "Waiter"];

export default function AttendancePage() {
  const { user } = useAuth();
  const [currentTime, setCurrentTime] = useState(() => getNow());

  // Trạng thái bộ lọc thời gian
  const [period, setPeriod] = useState(() => {
    try { return sessionStorage.getItem("SMART_SCHEDULING_HR_PERIOD") || "week"; } catch { return "week"; }
  });
  const [fromDate, setFromDate] = useState(() => {
    try { return sessionStorage.getItem("SMART_SCHEDULING_HR_FROM") || ""; } catch { return ""; }
  });
  const [toDate, setToDate] = useState(() => {
    try { return sessionStorage.getItem("SMART_SCHEDULING_HR_TO") || ""; } catch { return ""; }
  });

  const [status, setStatus] = useState("all");
  const [roleTag, setRoleTag] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list"); // "list" | "grid"

  const [employees, setEmployees] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [detail, setDetail] = useState(null);

  // Cập nhật đồng hồ mỗi phút
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(getNow()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Lắng nghe thay đổi dữ liệu từ Sổ cái SSOT
  useEffect(() => {
    const fetchEmps = () => {
      getEmployeeOptions().then((o) => setEmployees(o.employees ?? o ?? [])).catch(() => setEmployees([]));
    };
    fetchEmps();
    return subscribeAttendance(() => {
      fetchEmps();
      setRefreshKey((k) => k + 1);
    });
  }, []);

  const rangeError = useMemo(() => {
    if (period !== "range") return "";
    if (!fromDate || !toDate) return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, fromDate, toDate]);

  const query = useMemo(() => {
    if (period === "today") return { period: "range", from: todayISO(), to: todayISO() };
    return { period, from: fromDate, to: toDate };
  }, [period, fromDate, toDate]);

  // Tải dữ liệu đối soát chấm công
  useEffect(() => {
    if (rangeError) return undefined;
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) { setLoading(true); setError(""); }
    });
    getAttendanceRecords({ ...query, employeeId: "all" })
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError("Không tải được dữ liệu đối soát chấm công"))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [query, rangeError, refreshKey]);

  // Nhãn tuần hiển thị
  const weekLabel = useMemo(() => {
    const start = new Date(currentTime);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${pad(start.getDate())}/${pad(start.getMonth() + 1)} – ${fmtDate(end)}`;
  }, [currentTime]);

  const counts = data?.counts ?? null;
  const allRows = useMemo(() => data?.rows ?? [], [data]);
  const keyword = search.trim().toLowerCase();
  const matchSearch = (name, id) => !keyword || `${name} ${id}`.toLowerCase().includes(keyword);

  const rows = useMemo(
    () =>
      allRows.filter(
        (r) =>
          matchStatusFilter(r.status, status) &&
          (roleTag === "all" || r.roleTag === roleTag) &&
          matchSearch(r.employeeName, r.employeeId)
      ),
    [allRows, status, roleTag, keyword] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const gridEmployees = employees.filter((e) => matchSearch(e.name, e.id));
  const navEmployees = employees.filter((e) => allRows.some((r) => r.employeeId === e.id));
  const missingCount = counts?.["Missing-Checkout"] ?? 0;
  const canClear = period !== "week" || fromDate !== "" || toDate !== "" || status !== "all" || roleTag !== "all" || search !== "";

  const resetFilters = () => {
    setPeriod("week");
    setFromDate("");
    setToDate("");
    setStatus("all");
    setRoleTag("all");
    setSearch("");
  };

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    pagedItems: pageRows,
    resetPage,
  } = usePagination(rows, 7);

  useEffect(() => {
    resetPage();
  }, [period, fromDate, toDate, status, roleTag, search, view]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const compTotal = counts?.completedTotal ?? 0;
  const onTimePct = compTotal > 0 ? Math.round(((counts?.["On-Time"] ?? 0) / compTotal) * 100) : 0;
  const latePct = compTotal > 0 ? Math.round(((counts?.Late ?? 0) / compTotal) * 100) : 0;
  const absentPct = compTotal > 0 ? Math.round(((counts?.Absent ?? 0) / compTotal) * 100) : 0;

  const statItems = rangeError || !counts ? null : [
    { key: "total", icon: <Clock size={18} strokeWidth={1.8} />, label: "Tổng ca", value: `${counts.total} ca`, note: `Đã kết thúc: ${compTotal} ca` },
    { key: "ontime", icon: <CheckCircle2 size={18} strokeWidth={1.8} />, label: "Đúng giờ", value: `${onTimePct}%`, note: `${counts["On-Time"] ?? 0} ca` },
    { key: "late", icon: <AlertTriangle size={18} strokeWidth={1.8} />, label: "Đi trễ", value: `${latePct}%`, note: `${counts.Late ?? 0} ca` },
    { key: "absent", icon: <UserX size={18} strokeWidth={1.8} />, label: "Vắng", value: `${absentPct}%`, note: `${counts.Absent ?? 0} ca (tính trên ca đã qua)` },
  ];

  const columns = getAttendanceColumns({ onOpenDetail: setDetail });

  const handleExportExcel = () => {
    if (!data || rows.length === 0) return;
    setExporting(true);
    setExportError("");
    try {
      exportAttendanceExcel({ data, rows, search, status, user });
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  const isLoading = loading && !rangeError;
  const exportDisabled = !data || rows.length === 0 || exporting || !!rangeError;

  return (
    <PageCard
      title="Chấm công"
      subtitle="Đối soát dữ liệu chấm công thực tế theo ca làm việc"
      tabs={ATTENDANCE_TABS}
      actions={
        <PeriodControl label="Khoảng ngày" options={PERIOD_OPTIONS} value={period} onChange={setPeriod}>
          {period === "range" ? (
            <DateRangeInputs from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          ) : (
            <span className="whitespace-nowrap tabular-nums">{data?.periodLabel ?? (period === "today" ? fmtDate(currentTime) : weekLabel)}</span>
          )}
        </PeriodControl>
      }
      stats={statItems && <StatStrip items={statItems} />}
    >
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

      {/* ===== CỤM BỘ LỌC VÀ TÌM KIẾM (Toolbar chuẩn) ===== */}
      <Toolbar
        search={<SearchInput value={search} onChange={setSearch} placeholder="Tìm nhân viên, mã NV..." />}
        filters={
          <>
            <select
              aria-label="Trạng thái"
              value={status}
              onChange={(e) => { setStatus(e.target.value); resetPage(); }}
              className={`${inputClass} w-52`}
            >
              {[
                { value: "all", label: "Tất cả", count: counts?.total ?? 0 },
                { value: "On-Time", label: "Đúng giờ", count: counts?.["On-Time"] ?? 0 },
                { value: "late_early", label: "Đi trễ / Về sớm", count: (counts?.Late ?? 0) + (counts?.["Early-Departure"] ?? 0) },
                { value: "absent_missing", label: "Vắng / Thiếu giờ ra (cần xử lý)", count: (counts?.Absent ?? 0) + (counts?.["Missing-Checkout"] ?? 0) },
                { value: "On-Leave", label: "Nghỉ phép", count: counts?.["On-Leave"] ?? 0 },
                { value: "incomplete", label: "Chưa hoàn tất", count: (counts?.Upcoming ?? 0) + (counts?.["In-Progress"] ?? 0) },
              ]
                .filter((opt) => opt.value === "all" || opt.count > 0 || opt.value === status)
                .map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label} ({opt.count})</option>
                ))}
            </select>

            <select
              aria-label="Vai trò"
              value={roleTag}
              onChange={(e) => { setRoleTag(e.target.value); resetPage(); }}
              className={`${inputClass} w-44`}
            >
              <option value="all">Tất cả vai trò</option>
              {ATTENDANCE_ROLES.map((r) => (
                <option key={r} value={r}>{roleLabel(r)}</option>
              ))}
            </select>
          </>
        }
        onClear={resetFilters}
        canClear={canClear}
        actions={
          <>
            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
              {[["list", "Danh sách"], ["grid", "Bảng chấm công"]].map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <ExportButton onClick={handleExportExcel} disabled={exportDisabled} loading={exporting} />
          </>
        }
        legend={
          <p className="text-[13px] text-slate-500">
            Kỳ làm việc: <span className="font-medium text-slate-800">{data?.periodLabel ?? weekLabel}</span> • Bấm vào dòng để xem chi tiết • Bản ghi thuộc kỳ lương đã chốt không thể điều chỉnh
          </p>
        }
      />

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}

      {/* ===== CẢNH BÁO CA THIẾU GIỜ RA ===== */}
      {missingCount > 0 && status !== "Missing-Checkout" && !rangeError && (
        <Alert
          dot={STATUS_HEX["Missing-Checkout"]}
          action={
            <button
              type="button"
              onClick={() => setStatus("Missing-Checkout")}
              className="font-semibold text-slate-900 underline underline-offset-2 hover:text-[#3F62C4]"
            >
              Xem các ca này
            </button>
          }
        >
          Có {missingCount} ca thiếu giờ ra chưa được tính giờ làm. Mở chi tiết nhân viên và chọn “Điều chỉnh” để nhập giờ ra.
        </Alert>
      )}

      {/* ===== BẢNG DỮ LIỆU CHẤM CÔNG ===== */}
      <div>
        {error && <ErrorMessage message={error} />}
        {isLoading && !error && <Loading text="Đang tải dữ liệu..." />}
        {!isLoading && !error && rangeError && <p className="py-10 text-center text-[15px] text-slate-500">{rangeError}</p>}

        {!isLoading && !error && !rangeError && data && (
          <>
            {counts.total === 0 ? (
              <p className="py-10 text-center text-[15px] text-slate-500">Chưa có dữ liệu chấm công trong khoảng đã chọn.</p>
            ) : view === "grid" ? (
              <>
                {(period === "today" || (data?.from && data?.to && data.from === data.to)) && (
                  <div className="mb-3 flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-[13px] text-amber-800">
                    <span className="flex items-center gap-2">
                      <span className="font-semibold text-amber-600">ℹ</span>
                      <span>Đang xem 1 ngày. Chọn <strong>'Tuần này'</strong> để xem cả tuần.</span>
                    </span>
                  </div>
                )}
                <AttendanceGrid
                  from={data.from}
                  to={data.to}
                  employees={gridEmployees}
                  rows={allRows}
                  status={status}
                  onSelect={(row) => setDetail({ employeeId: row.employeeId, rowId: row.id })}
                />
              </>
            ) : rows.length === 0 ? (
              <p className="py-10 text-center text-[15px] text-slate-500">Không có bản ghi phù hợp với bộ lọc hiện tại.</p>
            ) : (
              <Table variant="clean" minWidth={900} columns={columns} rows={pageRows} onRowClick={(r) => setDetail({ employeeId: r.employeeId })} />
            )}
          </>
        )}
      </div>

      {/* ===== PHÂN TRANG ===== */}
      {view === "list" && !isLoading && !error && !rangeError && rows.length > 0 && (
        <Pagination page={page} pageCount={pageCount} total={rows.length} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />
      )}

      {/* ===== HỘP THOẠI CHI TIẾT & ĐIỀU CHỈNH ===== */}
      <AttendanceDetailModal
        open={!!detail}
        employeeId={detail?.employeeId}
        focusRowId={detail?.rowId}
        employees={navEmployees}
        rows={allRows}
        periodLabel={data?.periodLabel}
        onClose={() => setDetail(null)}
        onNavigate={(id) => setDetail({ employeeId: id })}
        onSaved={(msg) => {
          setNotice(msg);
          setRefreshKey((k) => k + 1);
        }}
      />
    </PageCard>
  );
}
