import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { useAuth } from "../../../context/AuthContext";
import { getEmployeeOptions } from "../../../services/workHoursService";
import { getAttendanceRecords, subscribeAttendance } from "../../../services/attendanceService";
import Loading from "../../../components/Loading";
import ErrorMessage from "../../../components/ErrorMessage";
import AttendanceGrid from "../../../components/AttendanceGrid";
import Button from "../../../components/Button";
import MenuIcon from "../../../components/MenuIcon";
import { inputClass } from "../../../components/FilterBar";
import Table from "../../../components/Table";
import { Person, StatusPill, RowActions } from "../../../components/Tablekit";
import {
  PageCard, StatStrip, PeriodControl, DateRangeInputs, SearchInput, ExportButton, Alert, Pagination, HR_TABS,
} from "../../../components/PageKit";
import AttendanceDetailModal, { STATUS_LIST, STATUS_VI, STATUS_HEX, fmtDuration, toMin } from "./AttendanceDetailModal";

// US24 - Đối soát chấm công (Manager) + US25 - Điều chỉnh dữ liệu chấm công
// Khung, ô số liệu, ô chọn kỳ, tìm kiếm, xuất Excel, thông báo, phân trang: lấy từ components/PageKit.jsx.
// Bảng: components/Table.jsx + TableKit.jsx. Bấm một dòng để mở chi tiết nhân viên (AttendanceDetailModal).

const STATUS_ICON = {
  "On-Time": "clipboardCheck",
  Late: "clock",
  "Early-Departure": "calendar",
  Absent: "fileText",
  "Missing-Checkout": "userPlus",
};

const PERIOD_OPTIONS = [
  { value: "today", label: "Hôm nay" },
  { value: "week", label: "Tuần này" },
  { value: "range", label: "Tùy chọn" },
];

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const todayISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

// "08:05 ····· 7g55 ····· 16:00"
function InOut({ r }) {
  if (r.status === "Absent") return <span className="text-slate-400">Không có dữ liệu</span>;
  const a = toMin(r.checkIn);
  const b = toMin(r.checkOut);
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap tabular-nums">
      <span>{r.checkIn || "—"}</span>
      <span className="inline-flex items-center gap-1.5 text-[12px] text-slate-400">
        <span className="w-5 border-t border-dotted border-slate-300" />
        {a != null && b != null ? fmtDuration(b - a) : "—"}
        <span className="w-5 border-t border-dotted border-slate-300" />
      </span>
      {r.checkOut ? <span>{r.checkOut}</span> : <span className="font-medium text-slate-900">Chưa có giờ ra</span>}
    </span>
  );
}

export default function AttendancePage() {
  const { user } = useAuth();

  const [currentTime, setCurrentTime] = useState(new Date());

  const [period, setPeriod] = useState("week");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("list"); // "list" = Danh sách, "grid" = Bảng chấm công
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);

  const [employees, setEmployees] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  // Chi tiết nhân viên: { employeeId, rowId? } (rowId = mở thẳng form điều chỉnh)
  const [detail, setDetail] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Nhãn ngày hiển thị trong ô chọn kỳ (tuần: Thứ Hai -> Chủ Nhật)
  const weekLabel = (() => {
    const start = new Date(currentTime);
    start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    return `${pad(start.getDate())}/${pad(start.getMonth() + 1)} – ${fmtDate(end)}`;
  })();

  const canClear = period !== "week" || fromDate !== "" || toDate !== "" || status !== "all" || search !== "";
  const resetFilters = () => {
    setPeriod("week");
    setFromDate("");
    setToDate("");
    setStatus("all");
    setSearch("");
    setExportError("");
  };

  const rangeError = useMemo(() => {
    if (period !== "range") return "";
    if (!fromDate || !toDate) return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, fromDate, toDate]);

  // "Hôm nay" = khoảng ngày chỉ gồm hôm nay
  const query = useMemo(() => {
    if (period === "today") return { period: "range", from: todayISO(), to: todayISO() };
    return { period, from: fromDate, to: toDate };
  }, [period, fromDate, toDate]);

  useEffect(() => {
    const fetchOptions = () => {
      getEmployeeOptions()
        .then((o) => setEmployees(o.employees))
        .catch(() => setEmployees([]));
    };
    fetchOptions();
    const unsub = subscribeAttendance(() => {
      fetchOptions();
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (rangeError) return undefined;
    let cancelled = false; // tránh kết quả cũ ghi đè kết quả mới khi đổi bộ lọc nhanh
    queueMicrotask(() => {
      if (!cancelled) {
        setLoading(true);
        setError("");
      }
    });
    getAttendanceRecords({ ...query, employeeId: "all" })
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError("Không tải được dữ liệu đối soát chấm công"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query, rangeError, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  // Đổi bộ lọc / kích thước trang -> về trang 1 (state derivation)
  const [prevFilterKey, setPrevFilterKey] = useState("");
  const currentFilterKey = `${JSON.stringify(query)}|${status}|${search}|${pageSize}|${view}`;
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setPage(1);
  }

  const isLoading = loading && !rangeError;

  const counts = data?.counts;
  const allRows = useMemo(() => data?.rows ?? [], [data]);
  const keyword = search.trim().toLowerCase();
  const matchSearch = (name, id) => !keyword || `${name} ${id}`.toLowerCase().includes(keyword);

  // Danh sách & Excel: lọc theo trạng thái + tên/mã nhân viên. Dạng lưới: tô mờ ca không khớp trạng thái.
  const rows = useMemo(
    () => allRows.filter((r) => (status === "all" || r.status === status) && matchSearch(r.employeeName, r.employeeId)),
    [allRows, status, keyword] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const gridEmployees = employees.filter((e) => matchSearch(e.name, e.id));
  const navEmployees = employees.filter((e) => allRows.some((r) => r.employeeId === e.id));
  const missingCount = counts?.["Missing-Checkout"] ?? 0;

  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  // ---------- ô số liệu tóm tắt (bấm để lọc nhanh) ----------
  const statItems =
    counts && !rangeError
      ? STATUS_LIST.map((s) => ({
          key: s,
          icon: <MenuIcon name={STATUS_ICON[s]} size={18} />,
          dot: STATUS_HEX[s],
          label: STATUS_VI[s],
          value: counts[s],
          note: `${counts.total > 0 ? Math.round((counts[s] / counts.total) * 100) : 0}% số ca`,
          active: status === s,
          onClick: () => setStatus(status === s ? "all" : s),
        }))
      : null;

  // ---------- menu ⋮ ----------
  const menuItems = (r) => [
    { label: "Xem chi tiết", onClick: () => setDetail({ employeeId: r.employeeId }) },
    {
      label: r.locked ? "Điều chỉnh (kỳ lương đã chốt)" : "Điều chỉnh",
      disabled: r.locked,
      onClick: () => setDetail({ employeeId: r.employeeId, rowId: r.id }),
    },
  ];

  // Cột của bảng danh sách (components/Table.jsx)
  const columns = [
    { key: "employee", label: "Nhân viên", render: (r) => <Person name={r.employeeName} sub={r.employeeId} /> },
    { key: "date", label: "Ngày", className: "whitespace-nowrap", render: (r) => r.date },
    {
      key: "shift",
      label: "Ca",
      className: "whitespace-nowrap",
      render: (r) => (
        <>
          {r.shiftName}
          <span className="block text-[12px] text-slate-500">{r.scheduled}</span>
        </>
      ),
    },
    { key: "inout", label: "Giờ vào – ra", render: (r) => <InOut r={r} /> },
    {
      key: "late",
      label: "Đi trễ / Về sớm",
      className: "whitespace-nowrap",
      render: (r) =>
        r.lateMin > 0 || r.earlyMin > 0 ? (
          <span className="font-medium">
            {r.lateMin > 0 && <span className="block">Đi trễ {r.lateMin} phút</span>}
            {r.earlyMin > 0 && <span className="block">Về sớm {r.earlyMin} phút</span>}
          </span>
        ) : (
          <span className="text-slate-400">—</span>
        ),
    },
    {
      key: "status",
      label: "Trạng thái",
      render: (r) => (
        <span className="inline-flex items-center gap-2">
          <StatusPill hex={STATUS_HEX[r.status]}>{STATUS_VI[r.status] ?? r.status}</StatusPill>
          {r.adjusted && <span title="Đã chỉnh sửa" className="text-[12px] text-slate-500">✎ Đã sửa</span>}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (r) => <RowActions label={`Thao tác với ca của ${r.employeeName}`} items={menuItems(r)} />,
    },
  ];

  // ---------- xuất Excel ----------
  const handleExportExcel = () => {
    if (!data || rows.length === 0) return;
    setExporting(true);
    setExportError("");
    try {
      const meta = [
        ["Smart Scheduling - Báo cáo Đối soát chấm công"],
        [`Kỳ báo cáo: ${data.periodLabel}`],
        [`Bộ lọc: Nhân viên - ${search.trim() || "Tất cả"}; Trạng thái - ${status === "all" ? "Tất cả" : STATUS_VI[status] ?? status}`],
        [`Ngày xuất: ${fmtDate(new Date())}`],
        [`Người xuất: ${user?.name ?? ""}`],
        [],
      ];
      const header = ["Nhân viên", "Mã NV", "Ngày", "Ca", "Giờ theo lịch", "Giờ vào", "Giờ ra", "Phút trễ", "Phút về sớm", "Trạng thái", "Đã chỉnh sửa"];
      const body = rows.map((r) => [
        r.employeeName, r.employeeId, r.date, r.shiftName, r.scheduled,
        r.checkIn || "", r.checkOut || "", r.lateMin, r.earlyMin, STATUS_VI[r.status] ?? r.status, r.adjusted ? "Có" : "",
      ]);
      const ws = XLSX.utils.aoa_to_sheet([...meta, header, ...body]);
      ws["!cols"] = [26, 10, 12, 10, 16, 10, 10, 10, 12, 18, 14].map((wch) => ({ wch }));
      ws["!merges"] = [0, 1, 2, 3, 4].map((r) => ({ s: { r, c: 0 }, e: { r, c: 10 } }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Doi soat cham cong");
      const d = new Date();
      XLSX.writeFile(wb, `doi-soat-cham-cong_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.xlsx`);
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  const exportDisabled = !data || rows.length === 0 || exporting || !!rangeError;

  return (
    <PageCard
      title="Tổng hợp chấm công"
      subtitle="Theo dõi và đối chiếu giờ chấm công với lịch làm việc chính thức."
      tabs={HR_TABS}
      actions={
        <PeriodControl label="Khoảng ngày" options={PERIOD_OPTIONS} value={period} onChange={setPeriod}>
          {period === "range" ? (
            <DateRangeInputs from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          ) : (
            <span className="whitespace-nowrap tabular-nums">{period === "today" ? fmtDate(currentTime) : weekLabel}</span>
          )}
        </PeriodControl>
      }
      stats={statItems && <StatStrip items={statItems} />}
    >
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

      {/* THANH CÔNG CỤ */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <SearchInput value={search} onChange={setSearch} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <select aria-label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
              <option value="all">Tất cả trạng thái</option>
              {STATUS_LIST.map((s) => (
                <option key={s} value={s}>
                  {STATUS_VI[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
            {[
              ["list", "Danh sách"],
              ["grid", "Bảng chấm công"],
            ].map(([v, label]) => (
              <button
                key={v}
                type="button"
                aria-pressed={view === v}
                onClick={() => setView(v)}
                className={`rounded-md px-3 py-1.5 font-medium transition-colors ${view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
              >
                {label}
              </button>
            ))}
          </div>

          <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
            Xóa bộ lọc
          </Button>
          <ExportButton onClick={handleExportExcel} disabled={exportDisabled} loading={exporting} />
        </div>
      </div>

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}

      {/* Cảnh báo ca thiếu giờ ra (US24) */}
      {missingCount > 0 && status !== "Missing-Checkout" && !rangeError && (
        <Alert
          dot={STATUS_HEX["Missing-Checkout"]}
          action={
            <button type="button" onClick={() => setStatus("Missing-Checkout")} className="font-semibold text-slate-900 underline underline-offset-2 hover:text-slate-600">
              Xem các ca này
            </button>
          }
        >
          Có {missingCount} ca thiếu giờ ra chưa được tính giờ làm. Mở chi tiết nhân viên và chọn “Điều chỉnh” để nhập giờ ra.
        </Alert>
      )}

      {/* BẢNG */}
      <div>
        <p className="mb-2 text-[13px] text-slate-500">
          <span className="font-medium text-slate-800">{data?.periodLabel ?? "—"}</span>
          <span className="ml-2 hidden lg:inline">
            • {view === "grid" ? "Bấm vào ô để điều chỉnh • " : "Bấm vào dòng để xem chi tiết • "}Bản ghi thuộc kỳ lương đã chốt không thể điều chỉnh
          </span>
        </p>

        {error && <ErrorMessage message={error} />}
        {isLoading && !error && <Loading text="Đang tải dữ liệu..." />}
        {!isLoading && !error && rangeError && <p className="py-10 text-center text-[15px] text-slate-500">{rangeError}</p>}

        {!isLoading && !error && !rangeError && data && (
          <>
            {counts.total === 0 ? (
              <p className="py-10 text-center text-[15px] text-slate-500">Chưa có dữ liệu chấm công trong khoảng đã chọn.</p>
            ) : view === "grid" ? (
              <AttendanceGrid
                from={data.from}
                to={data.to}
                employees={gridEmployees}
                rows={allRows}
                status={status}
                onSelect={(row) => setDetail({ employeeId: row.employeeId, rowId: row.id })}
              />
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
        <Pagination page={safePage} pageCount={pageCount} total={rows.length} pageSize={pageSize} onPage={setPage} onPageSize={setPageSize} />
      )}

      {/* Chi tiết nhân viên + điều chỉnh (US25) + lịch sử */}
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