import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { Clock, CheckCircle2, TrendingUp, Moon } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { getEmployeeOptions, getWorkHoursSummary, subscribeWorkHours } from "../../../services/workHoursService";
import { getEmployeeById } from "../../../mocks/scheduleMockData";
import Loading from "../../../components/Loading";
import ErrorMessage from "../../../components/ErrorMessage";
import Button from "../../../components/Button";
import { PERIOD_OPTIONS, inputClass } from "../../../components/FilterBar";
import Table from "../../../components/Table";
import { Person, StatusPill, RowActions } from "../../../components/Tablekit";
import {
  PageCard, StatStrip, PeriodControl, DateRangeInputs, SearchInput, ExportButton, Alert, Pagination, HR_TABS, roleLabel,
} from "../../../components/PageKit";
import WorkHoursDetailModal from "./WorkHoursDetailModal";

// US13 - Tổng hợp giờ làm (Manager) + US28 - Xuất Excel
// Khung, ô số liệu, ô chọn kỳ, tìm kiếm, xuất Excel, thông báo, phân trang: lấy từ components/PageKit.jsx.
// Bảng: components/Table.jsx + TableKit.jsx. Hộp chi tiết từng ca: WorkHoursDetailModal.

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const round1 = (n) => Math.round(n * 10) / 10;
const fmtHours = (h) => `${h.toLocaleString("vi-VN")}h`;
const signed = (n) => (n > 0 ? `+${n}` : `${n}`);

// Mức hoàn thành giờ làm so với lịch
const ratioHex = (ratio) => (ratio >= 100 ? "#10b981" : ratio >= 80 ? "#f59e0b" : "#f43f5e");

export default function WorkHoursPage() {
  const { user } = useAuth();

  // Bộ lọc
  const [period, setPeriod] = useState("week");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [employeeId, setEmployeeId] = useState("all");
  const [roleTag, setRoleTag] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("default");

  const [options, setOptions] = useState({ employees: [], roleTags: [] });
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [notice, setNotice] = useState("");
  const [detailEmployee, setDetailEmployee] = useState(null);

  // Phân trang
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const canClear =
    period !== "week" || fromDate !== "" || toDate !== "" || employeeId !== "all" || roleTag !== "all" || searchTerm !== "" || sortBy !== "default";

  const resetFilters = () => {
    setPeriod("week");
    setFromDate("");
    setToDate("");
    setEmployeeId("all");
    setRoleTag("all");
    setSearchTerm("");
    setSortBy("default");
    setExportError("");
  };

  const rangeError = useMemo(() => {
    if (period !== "range") return "";
    if (!fromDate || !toDate) return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, fromDate, toDate]);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    getEmployeeOptions()
      .then(setOptions)
      .catch(() => setOptions({ employees: [], roleTags: [] }));

    const unsub = subscribeWorkHours(() => {
      getEmployeeOptions()
        .then(setOptions)
        .catch(() => {});
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (rangeError) {
      queueMicrotask(() => {
        setSummary(null);
        setError("");
        setLoading(false);
      });
      return undefined;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setLoading(true);
        setError("");
      }
    });
    getWorkHoursSummary({ period, from: fromDate, to: toDate, employeeId, roleTag })
      .then((data) => !cancelled && setSummary(data))
      .catch(() => !cancelled && setError("Không tải được dữ liệu tổng hợp giờ làm"))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period, fromDate, toDate, employeeId, roleTag, rangeError, refreshKey]);

  const employeeMap = useMemo(() => {
    const map = {};
    for (const e of options.employees) map[e.id] = e;
    return map;
  }, [options.employees]);

  const rows = useMemo(() => {
    if (!summary) return [];
    let list = summary.rows.map((r) => {
      const emp = employeeMap[r.employeeId];
      const rosterEmp = getEmployeeById(r.employeeId);
      const scheduled = r.scheduledHours;
      const actual = r.actualHours;
      const ratio = scheduled > 0 ? Math.round((actual / scheduled) * 100) : actual > 0 ? 100 : 0;

      return {
        ...r,
        id: r.employeeId,
        name: emp?.name ?? rosterEmp?.name ?? r.employeeId,
        roleTag: emp?.roleTag ?? rosterEmp?.roleTag ?? "",
        role: rosterEmp?.role ?? "",
        contract: rosterEmp?.contract ?? "Toàn thời gian",
        diff: round1(actual - scheduled),
        ratio,
      };
    });

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase().trim();
      list = list.filter(
        (r) => r.name.toLowerCase().includes(q) || r.employeeId.toLowerCase().includes(q) || r.roleTag.toLowerCase().includes(q)
      );
    }

    if (sortBy === "actual-desc") list.sort((a, b) => b.actualHours - a.actualHours);
    else if (sortBy === "diff-desc") list.sort((a, b) => b.diff - a.diff);
    else if (sortBy === "shifts-desc") list.sort((a, b) => b.shiftCount - a.shiftCount);

    return list;
  }, [summary, employeeMap, searchTerm, sortBy]);

  const totals = useMemo(() => {
    const t = rows.reduce(
      (acc, r) => ({
        shiftCount: acc.shiftCount + r.shiftCount,
        scheduledHours: acc.scheduledHours + r.scheduledHours,
        actualHours: acc.actualHours + r.actualHours,
        nightHours: acc.nightHours + r.nightHours,
        holidayHours: acc.holidayHours + r.holidayHours,
      }),
      { shiftCount: 0, scheduledHours: 0, actualHours: 0, nightHours: 0, holidayHours: 0 }
    );
    return {
      shiftCount: t.shiftCount,
      scheduledHours: round1(t.scheduledHours),
      actualHours: round1(t.actualHours),
      diff: round1(t.actualHours - t.scheduledHours),
      nightHours: round1(t.nightHours),
      holidayHours: round1(t.holidayHours),
    };
  }, [rows]);

  const overallRatio =
    totals.scheduledHours > 0 ? Math.round((totals.actualHours / totals.scheduledHours) * 100) : totals.actualHours > 0 ? 100 : 0;

  // Đổi bộ lọc / kích thước trang -> về trang 1
  const [prevFilterKey, setPrevFilterKey] = useState("");
  const currentFilterKey = `${period}|${fromDate}|${toDate}|${employeeId}|${roleTag}|${searchTerm}|${pageSize}`;
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setPage(1);
  }

  // Cắt dữ liệu theo trang (dòng "Tổng cộng" vẫn tính trên toàn bộ nhân viên đã lọc)
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExportExcel = () => {
    if (!summary || rows.length === 0) return;
    setExporting(true);
    setExportError("");
    try {
      const empName = employeeId === "all" ? "Tất cả" : employeeMap[employeeId]?.name ?? employeeId;
      const meta = [
        ["Smart Scheduling - Báo cáo Tổng hợp giờ làm"],
        [`Kỳ báo cáo: ${summary.periodLabel}`],
        [`Bộ lọc: Nhân viên - ${empName}; Vai trò - ${roleTag === "all" ? "Tất cả" : roleLabel(roleTag)}`],
        [`Ngày xuất: ${fmtDate(new Date())}`],
        [`Người xuất: ${user?.name ?? ""}`],
        [],
      ];
      const header = ["Mã NV", "Họ và tên", "Vai trò", "Số ca", "Giờ theo lịch", "Giờ thực tế", "Chênh lệch", "Giờ ca đêm", "Giờ ngày lễ"];
      const body = rows.map((r) => [r.employeeId, r.name, roleLabel(r.roleTag), r.shiftCount, r.scheduledHours, r.actualHours, r.diff, r.nightHours, r.holidayHours]);
      const totalRow = ["Tổng cộng", "", "", totals.shiftCount, totals.scheduledHours, totals.actualHours, totals.diff, totals.nightHours, totals.holidayHours];

      const ws = XLSX.utils.aoa_to_sheet([...meta, header, ...body, totalRow]);
      ws["!cols"] = [10, 22, 14, 8, 14, 14, 12, 12, 12].map((wch) => ({ wch }));
      ws["!merges"] = [0, 1, 2, 3, 4].map((r) => ({ s: { r, c: 0 }, e: { r, c: 8 } }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Tong hop gio lam");

      const d = new Date();
      XLSX.writeFile(wb, `tong-hop-gio-lam_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.xlsx`);
      setNotice("Đã tải xuống báo cáo Excel thành công");
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  // ---------- ô số liệu tóm tắt ----------
  const statItems = rangeError
    ? null
    : [
        { key: "sched", icon: <Clock size={18} strokeWidth={1.8} />, label: "Giờ theo lịch", value: `${totals.scheduledHours}h`, note: `${totals.shiftCount} ca` },
        { key: "actual", icon: <CheckCircle2 size={18} strokeWidth={1.8} />, label: "Giờ thực tế", value: `${totals.actualHours}h`, note: `${overallRatio}% so với lịch` },
        {
          key: "diff",
          icon: <TrendingUp size={18} strokeWidth={1.8} />,
          label: "Chênh lệch",
          value: `${signed(totals.diff)}h`,
          note: totals.diff === 0 ? "Khớp kế hoạch" : totals.diff > 0 ? "Tăng ca" : "Thiếu giờ làm",
        },
        {
          key: "night",
          icon: <Moon size={18} strokeWidth={1.8} />,
          label: "Ca đêm và ngày lễ",
          value: `${round1(totals.nightHours + totals.holidayHours)}h`,
          note: `Đêm ${totals.nightHours}h • Lễ ${totals.holidayHours}h`,
        },
      ];

  // ---------- cột của bảng (components/Table.jsx) ----------
  const menuItems = (r) => [{ label: "Xem chi tiết", onClick: () => setDetailEmployee(r) }];
  const num = "whitespace-nowrap tabular-nums";
  const hoursOrZero = (h) => (h > 0 ? <span className="font-semibold">{fmtHours(h)}</span> : <span className="text-slate-400">0h</span>);
  const columns = [
    { key: "employee", label: "Nhân viên", render: (r) => <Person name={r.name} sub={`${r.employeeId} • ${roleLabel(r.roleTag)}`} /> },
    { key: "shifts", label: "Số ca", align: "right", className: num, render: (r) => `${r.shiftCount} ca` },
    { key: "scheduled", label: "Theo lịch", align: "right", className: num, render: (r) => fmtHours(r.scheduledHours) },
    { key: "actual", label: "Thực tế", align: "right", className: `${num} font-semibold`, render: (r) => fmtHours(r.actualHours) },
    {
      key: "diff",
      label: "Chênh lệch",
      align: "right",
      className: num,
      render: (r) =>
        r.diff === 0 ? (
          <span className="text-slate-500">0h</span>
        ) : (
          <span className={`font-semibold ${r.diff > 0 ? "text-emerald-700" : "text-rose-700"}`}>{signed(r.diff)}h</span>
        ),
    },
    { key: "night", label: "Ca đêm (x1.2)", align: "right", className: num, render: (r) => hoursOrZero(r.nightHours) },
    { key: "holiday", label: "Ngày lễ (x1.5)", align: "right", className: num, render: (r) => hoursOrZero(r.holidayHours) },
    {
      key: "ratio",
      label: "Hoàn thành",
      render: (r) =>
        r.shiftCount === 0 ? <span className="text-slate-400">Không có ca</span> : <StatusPill hex={ratioHex(r.ratio)}>{r.ratio}%</StatusPill>,
    },
    { key: "actions", label: "", align: "right", render: (r) => <RowActions label={`Thao tác với ${r.name}`} items={menuItems(r)} /> },
  ];
  const footer = {
    employee: `Tổng cộng (${rows.length} nhân viên)`,
    shifts: `${totals.shiftCount} ca`,
    scheduled: fmtHours(totals.scheduledHours),
    actual: fmtHours(totals.actualHours),
    diff: `${signed(totals.diff)}h`,
    night: fmtHours(totals.nightHours),
    holiday: fmtHours(totals.holidayHours),
    ratio: `${overallRatio}%`,
  };

  const exportDisabled = !summary || rows.length === 0 || exporting || !!rangeError;

  return (
    <PageCard
      title="Giờ làm việc"
      subtitle="Tổng hợp giờ làm theo lịch so với thực tế, chênh lệch và phụ cấp tính lương."
      tabs={HR_TABS}
      actions={
        <PeriodControl label="Khoảng ngày" options={PERIOD_OPTIONS} value={period} onChange={setPeriod}>
          {period === "range" ? (
            <DateRangeInputs from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          ) : (
            <span className="whitespace-nowrap tabular-nums">{summary?.periodLabel ?? "—"}</span>
          )}
        </PeriodControl>
      }
      stats={statItems && <StatStrip items={statItems} />}
    >
      {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

      {/* THANH CÔNG CỤ */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-4">
        <SearchInput value={searchTerm} onChange={setSearchTerm} />

        <div className="flex flex-wrap items-center gap-2">
          <div className="w-44">
            <select aria-label="Vai trò" value={roleTag} onChange={(e) => setRoleTag(e.target.value)} className={inputClass}>
              <option value="all">Tất cả vai trò</option>
              {options.roleTags.map((tag) => (
                <option key={tag} value={tag}>{roleLabel(tag)}</option>
              ))}
            </select>
          </div>

          <div className="w-48">
            <select aria-label="Nhân viên" value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} className={inputClass}>
              <option value="all">Tất cả nhân viên</option>
              {options.employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name}</option>
              ))}
            </select>
          </div>

          <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
            Xóa bộ lọc
          </Button>
          <ExportButton onClick={handleExportExcel} disabled={exportDisabled} loading={exporting} />
        </div>
      </div>

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}

      {/* BẢNG */}
      <p className="mb-2 text-[13px] text-slate-500">
        Kỳ làm việc: <span className="font-medium text-slate-800">{summary?.periodLabel ?? "—"}</span>
        <span className="ml-2 hidden lg:inline">• Bấm vào dòng để xem chi tiết từng ca</span>
      </p>

      {error && <ErrorMessage message={error} />}
      {loading && !error && <Loading text="Đang đồng bộ dữ liệu giờ làm..." />}
      {!loading && !error && rangeError && <p className="py-10 text-center text-[15px] text-slate-500">{rangeError}</p>}

      {!loading && !error && !rangeError &&
        (rows.length === 0 ? (
          <p className="py-12 text-center text-[15px] text-slate-500">Không tìm thấy nhân viên phù hợp với bộ lọc</p>
        ) : (
          <>
            <Table variant="clean" minWidth={960} columns={columns} rows={pageRows} footer={footer} onRowClick={setDetailEmployee} />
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

      {/* HỘP THOẠI CHI TIẾT TỪNG CA (component riêng) */}
      {detailEmployee && (
        <WorkHoursDetailModal
          employee={detailEmployee}
          period={period}
          from={fromDate}
          to={toDate}
          roleLabel={roleLabel}
          onClose={() => setDetailEmployee(null)}
        />
      )}
    </PageCard>
  );
}