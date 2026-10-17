import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { getPayrollSummary, subscribePayroll } from "../../../services/payrollService";
import { computeTotals, PAYROLL_COLUMNS } from "../../../mocks/payroll";
import Loading from "../../../components/Loading";
import ErrorMessage from "../../../components/ErrorMessage";
import Button from "../../../components/Button";
import { inputClass } from "../../../components/FilterBar";
import Table from "../../../components/Table";
import { Person, RowActions } from "../../../components/Tablekit";
import {
  PageCard, StatStrip, PeriodControl, DateRangeInputs, SearchInput, ExportButton, Alert, Pagination, HR_TABS, roleLabel, contractLabel,
} from "../../../components/PageKit";
import PayrollDetailModal from "./PayrollDetailModal";
import { exportReportExcel } from "../../../utils/exportExcel";
import { formatMoney } from "../../../utils/format";
import { currentMonth, fmtHours, monthRange, PAY_COLORS } from "../../../utils/Payrollutils";

// US23 (mục 2.23) - Bảng lương (Manager).
// Khung, dải tab, ô số liệu, ô chọn kỳ, tìm kiếm, xuất Excel, thông báo, phân trang: lấy từ components/PageKit.jsx.
// Bảng: components/Table.jsx + TableKit.jsx. Chi tiết từng nhân viên: PayrollDetailModal.
// Xuất file dùng utils/exportExcel.js (chung với các trang báo cáo).
// Lưu ý: tài liệu v2.0 (US23, US25) đang ghi "Xuất PDF". Nhóm dùng Excel nên nhớ cập nhật tài liệu cho khớp.

const PERIOD_OPTIONS = [
  { value: "month", label: "Theo tháng" },
  { value: "range", label: "Tùy chọn" },
];
const CONTRACTS = ["Full-time", "Part-time"]; // giá trị trong dữ liệu; tên hiển thị lấy từ contractLabel()

const I = {
  wallet: "M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2M3 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3M3 7h15a2 2 0 0 1 2 2v2m0 0h-4a2 2 0 0 0 0 4h4v-4Z",
  coins: "M12 6c4.4 0 8-1.1 8-2.5S16.4 1 12 1 4 2.1 4 3.5 7.6 6 12 6Zm8 2.5C20 9.9 16.4 11 12 11S4 9.9 4 8.5M20 13.5c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5M20 3.5v15c0 1.4-3.6 2.5-8 2.5s-8-1.1-8-2.5v-15",
  trend: "m3 17 6-6 4 4 8-8M15 7h6v6",
  gift: "M20 12v9H4v-9M2 7h20v5H2zM12 21V7M12 7H7.5a2.5 2.5 0 1 1 0-5C11 2 12 7 12 7Zm0 0h4.5a2.5 2.5 0 1 0 0-5C13 2 12 7 12 7Z",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
};
function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-[18px] w-[18px]" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

function ContractPill({ value }) {
  return (
    <span className="inline-flex items-center whitespace-nowrap rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[12px] font-medium text-slate-700">
      {contractLabel(value)}
    </span>
  );
}

export default function PayrollPage() {
  const { user } = useAuth();

  const [period, setPeriod] = useState("month");
  const [month, setMonth] = useState(currentMonth());
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [contract, setContract] = useState("all");
  const [search, setSearch] = useState("");

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const [detailId, setDetailId] = useState(null);

  // Phân trang
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);

  const canClear = period !== "month" || month !== currentMonth() || fromDate !== "" || toDate !== "" || contract !== "all" || search !== "";
  const resetFilters = () => {
    setPeriod("month");
    setMonth(currentMonth());
    setFromDate("");
    setToDate("");
    setContract("all");
    setSearch("");
    setExportError("");
  };

  const rangeError = useMemo(() => {
    if (period === "month") return month ? "" : "Vui lòng chọn tháng/năm.";
    if (!fromDate || !toDate) return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, month, fromDate, toDate]);

  // Tháng/năm cũng được đổi thành khoảng ngày để service chỉ xử lý một kiểu
  const query = useMemo(() => {
    if (period === "month" && month) {
      const m = monthRange(month);
      return { period: "range", from: m.from, to: m.to, label: m.label };
    }
    return { period: "range", from: fromDate, to: toDate };
  }, [period, month, fromDate, toDate]);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const unsub = subscribePayroll(() => {
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  // Mở trang / đổi kỳ đều tính lại từ dữ liệu chấm công mới nhất
  useEffect(() => {
    if (rangeError) {
      queueMicrotask(() => setLoading(false));
      return undefined;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setLoading(true);
        setError("");
      }
    });
    getPayrollSummary(query)
      .then((d) => {
        if (cancelled) return;
        setData(d);
      })
      .catch(() => {
        if (!cancelled) setError("Không tải được dữ liệu bảng lương");
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [query, rangeError, refreshKey]);

  const calculated = !!data;

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const keyword = search.trim().toLowerCase();
  const rows = useMemo(
    () =>
      (calculated ? data.rows : [])
        .filter((r) => (contract === "all" || r.contract === contract) && (!keyword || `${r.name} ${r.employeeId}`.toLowerCase().includes(keyword)))
        .map((r) => ({ ...r, id: r.employeeId })),
    [data, calculated, contract, keyword]
  );
  const totals = useMemo(() => computeTotals(rows), [rows]);

  // Lọc số ca thiếu giờ ra chỉ cho các nhân viên đang hiển thị trong bộ lọc
  const visibleEmployeeIds = useMemo(() => new Set(rows.map((r) => r.employeeId)), [rows]);
  const missing = useMemo(() => {
    if (!calculated) return 0;
    if (data.issues?.missingShifts) {
      return data.issues.missingShifts.filter((s) => visibleEmployeeIds.has(s.employeeId)).length;
    }
    return data.issues?.missingCheckout ?? 0;
  }, [calculated, data, visibleEmployeeIds]);

  const share = (v) => (totals.total > 0 ? Math.round((v / totals.total) * 100) : 0);

  const hasData = calculated && data.rows.length > 0;

  // Kỳ chưa kết thúc (ngày cuối kỳ còn ở tương lai): số liệu chỉ là tạm tính. "sv-SE" cho dạng YYYY-MM-DD theo giờ máy.
  const partial = calculated && !!data.to && data.to > new Date().toLocaleDateString("sv-SE");

  // Đổi bộ lọc / kích thước trang -> về trang 1
  const [prevFilterKey, setPrevFilterKey] = useState("");
  const currentFilterKey = `${JSON.stringify(query)}|${contract}|${search}|${pageSize}`;
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setPage(1);
  }

  // Cắt dữ liệu theo trang (dòng "Tổng cộng" và ô số liệu vẫn tính trên toàn bộ nhân viên đã lọc)
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  // ---------- ô số liệu tóm tắt ----------
  const statItems =
    hasData && !rangeError
      ? [
          { key: "total", icon: <Icon d={I.wallet} />, color: "#0f172a", label: "Tổng chi phí lương", value: formatMoney(totals.total), note: `${totals.employeeCount} nhân viên` },
          { key: "base", icon: <Icon d={I.coins} />, color: PAY_COLORS.base, label: "Lương cơ bản", value: formatMoney(totals.basePay), note: `${share(totals.basePay)}% tổng lương` },
          { key: "sur", icon: <Icon d={I.trend} />, color: PAY_COLORS.surcharge, label: "Tăng theo hệ số", value: formatMoney(totals.surcharge), note: `${share(totals.surcharge)}% tổng lương` },
          { key: "bonus", icon: <Icon d={I.gift} />, color: PAY_COLORS.bonus, label: "Thưởng Open Shift", value: formatMoney(totals.openShiftBonus), note: `${share(totals.openShiftBonus)}% tổng lương` },
          { key: "hours", icon: <Icon d={I.clock} />, color: "#64748b", label: "Giờ thực tế", value: `${fmtHours(totals.actualHours)} giờ`, note: `${totals.shiftCount} ca` },
        ]
      : null;

  // Bấm "Tính lương": tải lại dữ liệu mới nhất và chỉ hiện thông báo khi tính thành công
  const handleRun = async () => {
    if (rangeError || loading) return;
    setLoading(true);
    setError("");
    try {
      const d = await getPayrollSummary(query);
      setData(d);
      setNotice(`Đã tính lương ${d.periodLabel}`);
    } catch {
      setError("Không tải được dữ liệu bảng lương");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!calculated || rows.length === 0) return;
    setExporting(true);
    setExportError("");
    try {
      exportReportExcel({
        report: {
          title: "Bảng lương",
          sheetName: "Bang luong",
          fileBase: "bang-luong",
          periodLabel: partial ? `${data.periodLabel} (tạm tính)` : data.periodLabel,
          columns: PAYROLL_COLUMNS,
          rows,
          footer: { name: "Tổng cộng", ...totals },
        },
        filterText: `Nhân viên - ${search.trim() || "Tất cả"}; Hợp đồng - ${contract === "all" ? "Tất cả" : contractLabel(contract)}`,
        userName: user?.name ?? "",
      });
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  // ---------- cột của bảng (components/Table.jsx) ----------
  const num = "whitespace-nowrap tabular-nums";
  const columns = [
    { key: "employee", label: "Nhân viên", render: (r) => <Person name={r.name} sub={`${r.employeeId} • ${roleLabel(r.roleTag)}`} /> },
    { key: "contract", label: "Hợp đồng", render: (r) => <ContractPill value={r.contract} /> },
    { key: "actual", label: "Giờ thực tế", align: "right", className: num, render: (r) => fmtHours(r.actualHours) },
    { key: "night", label: "Giờ ca đêm", align: "right", className: num, render: (r) => fmtHours(r.nightHours) },
    { key: "holiday", label: "Giờ ngày lễ", align: "right", className: num, render: (r) => fmtHours(r.holidayHours) },
    { key: "base", label: "Lương cơ bản", align: "right", className: num, render: (r) => formatMoney(r.basePay) },
    { key: "sur", label: "Tăng theo hệ số", align: "right", className: num, render: (r) => formatMoney(r.surcharge) },
    { key: "bonus", label: "Thưởng Open Shift", align: "right", className: num, render: (r) => formatMoney(r.openShiftBonus) },
    { key: "total", label: "Tổng lương", align: "right", className: `${num} font-semibold`, render: (r) => formatMoney(r.total) },
    {
      key: "actions",
      label: "",
      align: "right",
      render: (r) => <RowActions label={`Thao tác với ${r.name}`} items={[{ label: "Xem chi tiết", onClick: () => setDetailId(r.employeeId) }]} />,
    },
  ];
  const footer = {
    employee: `Tổng cộng (${totals.employeeCount} nhân viên)`,
    actual: fmtHours(totals.actualHours),
    night: fmtHours(totals.nightHours),
    holiday: fmtHours(totals.holidayHours),
    base: formatMoney(totals.basePay),
    sur: formatMoney(totals.surcharge),
    bonus: formatMoney(totals.openShiftBonus),
    total: formatMoney(totals.total),
  };

  return (
    <PageCard
      title="Bảng lương"
      subtitle="Tính lương theo giờ thực tế đã đối soát và hệ số ca"
      tabs={HR_TABS}
      actions={
        <PeriodControl label="Kiểu chọn kỳ lương" options={PERIOD_OPTIONS} value={period} onChange={setPeriod}>
          {period === "month" ? (
            <input aria-label="Tháng/năm" type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="w-36 bg-transparent text-[14px] outline-none" />
          ) : (
            <DateRangeInputs from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          )}
        </PeriodControl>
      }
      stats={statItems && <StatStrip items={statItems} compact />}
    >
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

      {/* THANH CÔNG CỤ */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <SearchInput value={search} onChange={setSearch} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-48">
            <select aria-label="Loại hợp đồng" value={contract} onChange={(e) => setContract(e.target.value)} className={inputClass}>
              <option value="all">Tất cả hợp đồng</option>
              {CONTRACTS.map((c) => (
                <option key={c} value={c}>
                  {contractLabel(c)}
                </option>
              ))}
            </select>
          </div>
          <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
            Xóa bộ lọc
          </Button>
          <ExportButton onClick={handleExport} disabled={!calculated || rows.length === 0 || exporting || !!rangeError} loading={exporting} />
          <button
            type="button"
            onClick={handleRun}
            disabled={!!rangeError || loading}
            className="h-10 whitespace-nowrap rounded-lg bg-slate-900 px-5 text-[14px] font-medium text-white transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Tính lương
          </button>
        </div>
      </div>

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}

      {/* Cảnh báo ca thiếu giờ ra: chưa được tính lương, có nút nối sang trang chấm công */}
      {missing > 0 && !rangeError && (
        <Alert
          dot="#8b5cf6"
          action={
            <Link to="/manager/attendance" className="font-semibold text-slate-900 underline underline-offset-2 hover:text-slate-600">
              Đến trang Chấm công
            </Link>
          }
        >
          Có {missing} ca thiếu giờ ra nên đang được tính 0 giờ. Vào trang Chấm công, chọn “Điều chỉnh” để nhập giờ ra, bảng lương sẽ tự tính lại.
        </Alert>
      )}

      {/* BẢNG */}
      <div>
        <p className="mb-2 text-[13px] text-slate-500">
          <span className="font-medium text-slate-800">{calculated ? data.periodLabel : query.label ?? "—"}</span>
          {partial && <span className="ml-2 font-medium text-amber-700">• Kỳ chưa kết thúc, số liệu tạm tính</span>}
          <span className="ml-2 hidden lg:inline">• Bấm vào dòng để xem lương từng ca • Dữ liệu lương chỉ dùng nội bộ</span>
        </p>

        {error && <ErrorMessage message={error} />}
        {loading && !error && <Loading text="Đang tính lương..." />}
        {!loading && !error && rangeError && <p className="py-10 text-center text-[15px] text-slate-500">{rangeError}</p>}

        {!loading && !error && !rangeError && calculated &&
          (data.rows.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-slate-500">Chưa có dữ liệu chấm công trong kỳ lương đã chọn.</p>
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-slate-500">Không có nhân viên phù hợp với bộ lọc hiện tại.</p>
          ) : (
            <>
              <Table variant="clean" minWidth={1000} columns={columns} rows={pageRows} footer={footer} onRowClick={(r) => setDetailId(r.employeeId)} />
              <Pagination
                page={safePage}
                pageCount={pageCount}
                total={rows.length}
                pageSize={pageSize}
                onPage={setPage}
                onPageSize={setPageSize}
                unit="nhân viên"
              />
            </>
          ))}
      </div>

      <PayrollDetailModal open={!!detailId} employeeId={detailId} query={query} periodLabel={data?.periodLabel} onClose={() => setDetailId(null)} />
    </PageCard>
  );
}