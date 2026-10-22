/**
 * Tầng: Trang (Page) - Chấm công (Manager)
 * Chức năng: Theo dõi, đối soát và điều chỉnh giờ làm việc thực tế so với lịch phân công
 * Liên quan: US21 (Đối soát chấm công), US22 (Điều chỉnh chấm công)
 * Quy tắc: Dùng chung khung, component và thứ tự với trang Giờ làm
 */

import { useState, useEffect } from "react";
import { AlertTriangle, CheckCircle2, Clock, UserX } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import Loading from "../../../components/Loading";
import ErrorMessage from "../../../components/ErrorMessage";
import AttendanceGrid from "../../../components/AttendanceGrid";
import Button from "../../../components/Button";
import Table from "../../../components/Table";
import { inputClass } from "../../../components/FilterBar";
import {
  PageCard,
  StatStrip,
  PeriodControl,
  DateRangeInputs,
  SearchInput,
  ExportButton,
  Alert,
  Pagination,
  ATTENDANCE_TABS,
  roleLabel,
} from "../../../components/PageKit";
import AttendanceDetailModal from "./AttendanceDetailModal";
import {
  STATUS_HEX,
  PERIOD_OPTIONS,
  fmtDate,
} from "./attendanceData";
import { getAttendanceColumns } from "./attendanceColumns";
import { exportAttendanceExcel } from "./exportAttendanceExcel";
import { useAttendanceData } from "./hooks/useAttendanceData";
import { usePagination } from "../../../hooks/usePagination";

const ATTENDANCE_ROLES = ["Shift_Leader", "Barista", "Cashier", "Waiter"];

export default function AttendancePage() {
  const { user } = useAuth();
  const {
    currentTime,
    weekLabel,
    period,
    setPeriod,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    status,
    setStatus,
    roleTag,
    setRoleTag,
    search,
    setSearch,
    view,
    setView,
    canClear,
    resetFilters,
    rangeError,
    data,
    counts,
    allRows,
    rows,
    gridEmployees,
    navEmployees,
    missingCount,
    error,
    loading,
    refresh,
  } = useAttendanceData();

  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [detail, setDetail] = useState(null);

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    pagedItems: pageRows,
    resetPage,
  } = usePagination(rows, 7);

  // Tự động về trang 1 khi đổi bộ lọc
  useEffect(() => {
    resetPage();
  }, [period, fromDate, toDate, status, roleTag, search, view]); // eslint-disable-line react-hooks/exhaustive-deps

  // Tự ẩn thông báo sau 4 giây
  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const isLoading = loading && !rangeError;

  // Tỷ lệ phần trăm tính trên số ca đã kết thúc (completedTotal)
  const compTotal = counts?.completedTotal ?? 0;
  const onTimePct = compTotal > 0 ? Math.round(((counts?.["On-Time"] ?? 0) / compTotal) * 100) : 0;
  const latePct = compTotal > 0 ? Math.round(((counts?.Late ?? 0) / compTotal) * 100) : 0;
  const absentPct = compTotal > 0 ? Math.round(((counts?.Absent ?? 0) / compTotal) * 100) : 0;

  // Dải 4 ô số liệu tóm tắt (cùng StatStrip với Giờ làm)
  const statItems =
    rangeError || !counts
      ? null
      : [
          {
            key: "total",
            icon: <Clock size={18} strokeWidth={1.8} />,
            label: "Tổng ca",
            value: `${counts.total} ca`,
            note: `Đã kết thúc: ${compTotal} ca`,
          },
          {
            key: "ontime",
            icon: <CheckCircle2 size={18} strokeWidth={1.8} />,
            label: "Đúng giờ",
            value: `${onTimePct}%`,
            note: `${counts["On-Time"] ?? 0} ca`,
          },
          {
            key: "late",
            icon: <AlertTriangle size={18} strokeWidth={1.8} />,
            label: "Đi trễ",
            value: `${latePct}%`,
            note: `${counts.Late ?? 0} ca`,
          },
          {
            key: "absent",
            icon: <UserX size={18} strokeWidth={1.8} />,
            label: "Vắng",
            value: `${absentPct}%`,
            note: `${counts.Absent ?? 0} ca (tính trên ca đã qua)`,
          },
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

      {/* ===== 4. HÀNG LỌC (CÙNG LAYOUT VỚI GIỜ LÀM) ===== */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        {/* Tìm kiếm bên trái */}
        <SearchInput value={search} onChange={setSearch} placeholder="Tìm nhân viên, mã NV..." />

        {/* Dropdown ở giữa + Nút chuyển chế độ xem + Xóa bộ lọc + Xuất Excel */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Dropdown Trạng thái (6 nhóm gộp kèm số đếm, ẩn mục có số 0) */}
          <div className="w-64">
            <select
              aria-label="Trạng thái"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                resetPage();
              }}
              className={inputClass}
            >
              {[
                { value: "all", label: "Tất cả", count: counts?.total ?? 0 },
                { value: "On-Time", label: "Đúng giờ", count: counts?.["On-Time"] ?? 0 },
                {
                  value: "late_early",
                  label: "Đi trễ / Về sớm",
                  count: (counts?.Late ?? 0) + (counts?.["Early-Departure"] ?? 0),
                },
                {
                  value: "absent_missing",
                  label: "Vắng / Thiếu giờ ra (cần xử lý)",
                  count: (counts?.Absent ?? 0) + (counts?.["Missing-Checkout"] ?? 0),
                },
                { value: "On-Leave", label: "Nghỉ phép", count: counts?.["On-Leave"] ?? 0 },
                {
                  value: "incomplete",
                  label: "Chưa hoàn tất",
                  count: (counts?.Upcoming ?? 0) + (counts?.["In-Progress"] ?? 0),
                },
              ]
                .filter((opt) => opt.value === "all" || opt.count > 0 || opt.value === status)
                .map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({opt.count})
                  </option>
                ))}
            </select>
          </div>

          {/* Dropdown Vai trò */}
          <div className="w-40">
            <select
              aria-label="Vai trò"
              value={roleTag}
              onChange={(e) => {
                setRoleTag(e.target.value);
                resetPage();
              }}
              className={inputClass}
            >
              <option value="all">Tất cả vai trò</option>
              {ATTENDANCE_ROLES.map((r) => (
                <option key={r} value={r}>
                  {roleLabel(r)}
                </option>
              ))}
            </select>
          </div>

          {/* Nút chuyển chế độ xem Danh sách / Bảng chấm công (ngay trước Xóa bộ lọc) */}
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

          <Button type="button" variant="ghost" size="md" onClick={resetFilters} disabled={!canClear}>
            Xóa bộ lọc
          </Button>
          <ExportButton onClick={handleExportExcel} disabled={exportDisabled} loading={exporting} />
        </div>
      </div>

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}

      {/* ===== 5. BANNER CẢNH BÁO CA THIẾU GIỜ RA ===== */}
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

      {/* ===== 6. DÒNG CHÚ THÍCH CÙNG ĐỊNH DẠNG ===== */}
      <p className="mb-3 text-[13px] text-slate-500">
        Kỳ làm việc: <span className="font-medium text-slate-800">{data?.periodLabel ?? weekLabel}</span> • Bấm vào dòng để xem chi tiết • Bản ghi thuộc kỳ lương đã chốt không thể điều chỉnh
      </p>

      {/* ===== 7. BẢNG DỮ LIỆU ===== */}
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
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-amber-600">ℹ</span>
                      <span>Đang xem 1 ngày. Chọn <strong>'Tuần này'</strong> để xem cả tuần.</span>
                    </div>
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

      {/* PHÂN TRANG (chỉ cho dạng danh sách) */}
      {view === "list" && !isLoading && !error && !rangeError && rows.length > 0 && (
        <Pagination page={page} pageCount={pageCount} total={rows.length} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />
      )}

      {/* Chi tiết nhân viên + điều chỉnh (US22) + lịch sử */}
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
          refresh();
        }}
      />
    </PageCard>
  );
}
