import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { AlertTriangle, CalendarCheck, CheckCircle2, Clock, Download, UserX, Wallet } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getEmployeeOptions } from "../../services/workHoursService";
import { getReportData, getReportOverview } from "../../services/reportService";
import { exportReportExcel } from "../../utils/exportExcel";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import Table from "../../components/Table";
import Button from "../../components/Button";
import { PERIOD_OPTIONS, inputClass } from "../../components/FilterBar";

// US28 - Báo cáo. Giao diện đồng bộ với trang Giờ làm: một khung trắng bo góc -> tiêu đề -> thẻ chỉ số
// -> biểu đồ -> thanh công cụ -> bảng xem trước.
// Thẻ chỉ số + biểu đồ là TỔNG của cả tháng hiện tại (không phụ thuộc "Khoảng ngày") nên luôn bằng Bảng lương /
// Dashboard "Tháng này". Bảng xem trước và file Excel theo bộ lọc Loại báo cáo / Khoảng ngày / Role_Tag.

const REPORT_TYPES = [
  { value: "roster", label: "Lịch làm việc", to: "/manager/schedule", link: "Xem lịch làm việc" },
  { value: "hours", label: "Tổng hợp giờ làm", to: "/manager/work-hours", link: "Xem chi tiết giờ làm" },
  { value: "attendance", label: "Đối soát chấm công", to: "/manager/attendance", link: "Xem chi tiết chấm công" },
  { value: "payroll", label: "Bảng lương", to: "/manager/payroll", link: "Xem chi tiết bảng lương" },
  { value: "dashboard", label: "Dashboard", to: "/manager/dashboard", link: "Xem Dashboard" },
];

const PREVIEW_LIMIT = 50;
const AXIS_TICK = { fill: "#64748B", fontSize: 12 };
const GRID_COLOR = "#E2E8F0";
const PIE_COLORS = ["#6EE7B7", "#FCD34D", "#93C5FD", "#FDA4AF", "#C4B5FD"]; // On-Time, Late, Early-Departure, Absent, Missing-Checkout

const fmtNum = (n) => n.toLocaleString("vi-VN");
const fmtMoney = (n) => `${fmtNum(n)} đ`;

// Hiển thị giá trị theo kiểu cột (file Excel luôn ghi số thật)
function fmtCell(col, v) {
  if (v === undefined || v === null || v === "") return "";
  if (typeof v !== "number") return v;
  const s = fmtNum(v);
  if (col.format === "money") return `${s} đ`;
  if (col.format === "hours") return `${s} giờ`;
  if (col.format === "signed") return `${v > 0 ? "+" : ""}${s}`;
  return s;
}

// Thẻ chỉ số cùng kiểu trang Giờ làm
function StatCell({ icon: Icon, label, value, note }) {
  return (
    <div className="flex items-center gap-3 px-5 py-5">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <span className="min-w-0">
        <span className="block text-[14px] font-medium text-slate-700">{label}</span>
        <span className="flex flex-wrap items-baseline gap-x-2">
          <b className="text-[24px] font-semibold leading-tight tabular-nums text-slate-900">{value}</b>
          <span className="text-[13px] text-slate-600">{note}</span>
        </span>
      </span>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="mb-3">
        <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
        {subtitle && <p className="text-[13px] text-slate-600">{subtitle}</p>}
      </div>
      <div className="h-60">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default function ReportPage() {
  const { user } = useAuth();

  const [type, setType] = useState("hours");
  const [period, setPeriod] = useState("week");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [roleTag, setRoleTag] = useState("all");

  const [roleTags, setRoleTags] = useState([]);
  const [overview, setOverview] = useState(null); // thẻ chỉ số + biểu đồ (cả tháng hiện tại)
  const [report, setReport] = useState(null); // bảng xem trước của loại báo cáo đang chọn
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingReport, setLoadingReport] = useState(true);
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");
  const [notice, setNotice] = useState("");

  const meta = REPORT_TYPES.find((t) => t.value === type);

  const canClear = period !== "week" || fromDate !== "" || toDate !== "" || roleTag !== "all";
  const resetFilters = () => {
    setPeriod("week");
    setFromDate("");
    setToDate("");
    setRoleTag("all");
    setExportError("");
  };

  const rangeError = useMemo(() => {
    if (period !== "range") return "";
    if (!fromDate || !toDate) return "Vui lòng chọn đủ Từ ngày và Đến ngày.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, fromDate, toDate]);

  useEffect(() => {
    getEmployeeOptions()
      .then((o) => setRoleTags(o.roleTags))
      .catch(() => setRoleTags([]));
  }, []);

  // Thẻ chỉ số + biểu đồ: luôn là cả tháng hiện tại (không phụ thuộc "Khoảng ngày"), chỉ đổi theo Role_Tag
  useEffect(() => {
    let cancelled = false; // tránh kết quả cũ ghi đè kết quả mới khi đổi bộ lọc nhanh
    queueMicrotask(() => {
      if (!cancelled) {
        setLoadingOverview(true);
        setError("");
      }
    });
    getReportOverview({ period: "month", from: "", to: "", roleTag })
      .then((d) => !cancelled && setOverview(d))
      .catch(() => !cancelled && setError("Không tải được dữ liệu báo cáo"))
      .finally(() => !cancelled && setLoadingOverview(false));
    return () => {
      cancelled = true;
    };
  }, [roleTag]);

  // Bảng xem trước: phụ thuộc kỳ, Role_Tag và loại báo cáo
  useEffect(() => {
    if (rangeError) {
      queueMicrotask(() => setLoadingReport(false));
      return undefined;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setLoadingReport(true);
      }
    });
    getReportData(type, { period, from: fromDate, to: toDate, employeeId: "all", roleTag })
      .then((d) => !cancelled && setReport(d))
      .catch(() => !cancelled && setError("Không tải được dữ liệu báo cáo"))
      .finally(() => !cancelled && setLoadingReport(false));
    return () => {
      cancelled = true;
    };
  }, [type, period, fromDate, toDate, roleTag, rangeError]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleExport = () => {
    if (!report || report.rows.length === 0) return;
    setExporting(true);
    setExportError("");
    try {
      const { fileName } = exportReportExcel({
        report,
        filterText: `Role_Tag - ${roleTag === "all" ? "Tất cả" : roleTag}`,
        userName: user?.name ?? "",
      });
      setNotice(`Đã xuất file ${fileName}`);
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  const preview = useMemo(() => {
    if (!report) return null;
    return {
      columns: report.columns.map((c) => ({ key: c.key, label: c.label, align: c.align, render: (r) => fmtCell(c, r[c.key]) })),
      footer: report.footer ? Object.fromEntries(report.columns.map((c) => [c.key, fmtCell(c, report.footer[c.key])])) : null,
      rows: report.rows.slice(0, PREVIEW_LIMIT),
    };
  }, [report]);

  const c = overview?.cards;
  const showOverview = !!overview && !overview.empty && !error;
  const exportDisabled = !report || report.rows.length === 0 || exporting || !!rangeError;

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Thông báo */}
      {notice && (
        <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-[14px] font-medium text-white shadow-lg">
          <CheckCircle2 size={16} className="text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      {/* 1. TIÊU ĐỀ */}
      <div className="border-b border-slate-200 px-6 py-5">
        <h1 className="text-[18px] font-semibold leading-tight text-slate-900">Báo cáo</h1>
        <p className="mt-1 text-[14px] text-slate-500">
          Xem nhanh số liệu tháng hiện tại và xuất báo cáo ra file Excel: lịch làm việc, giờ làm, chấm công, bảng lương, Dashboard.
        </p>
      </div>

      {/* 2. SỐ LIỆU TÓM TẮT (tổng của cả tháng) */}
      {showOverview && (
        <div className="grid border-b border-slate-200 sm:grid-cols-2 xl:grid-cols-5 xl:divide-x xl:divide-slate-200">
          <StatCell icon={Clock} label="Giờ làm thực tế" value={`${fmtNum(c.actualHours)}h`} note={`Theo lịch ${fmtNum(c.scheduledHours)}h`} />
          <StatCell icon={Wallet} label="Tổng chi phí lương" value={fmtMoney(c.payrollCost)} note={`${fmtNum(c.totalShifts)} ca`} />
          <StatCell icon={CalendarCheck} label="Số ca đã làm" value={fmtNum(c.totalShifts)} note="ca" />
          <StatCell icon={AlertTriangle} label="Tỷ lệ đi trễ" value={`${fmtNum(c.lateRate)}%`} note={`${c.lateCount}/${c.totalShifts} ca`} />
          <StatCell icon={UserX} label="Tỷ lệ vắng" value={`${fmtNum(c.absentRate)}%`} note={`${c.absentCount}/${c.totalShifts} ca`} />
        </div>
      )}

      <div className="px-6 pb-4">
        {/* Biểu đồ tổng quan (cùng kỳ với thẻ chỉ số) */}
        {showOverview && (
          <div className="grid gap-4 border-b border-slate-200 py-5 lg:grid-cols-3">
            <ChartCard title="Chi phí lương theo nhân viên" subtitle={overview.periodLabel}>
              <BarChart data={overview.charts.payrollPerEmployee}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                <XAxis dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={(v) => v.split(" ").slice(-1)[0]} interval={0} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip cursor={{ fill: "#F1F5F9" }} formatter={(v) => fmtMoney(v)} />
                <Bar dataKey="total" name="Tổng lương" fill="#93C5FD" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ChartCard>

            <ChartCard title="Giờ theo lịch so với giờ thực tế" subtitle={overview.periodLabel}>
              <BarChart data={overview.charts.hoursPerEmployee}>
                <CartesianGrid stroke={GRID_COLOR} vertical={false} />
                <XAxis dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={(v) => v.split(" ").slice(-1)[0]} interval={0} />
                <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={36} />
                <Tooltip cursor={{ fill: "#F1F5F9" }} formatter={(v) => `${fmtNum(v)} giờ`} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
                <Bar dataKey="scheduled" name="Giờ theo lịch" fill="#A5B4FC" radius={[4, 4, 0, 0]} maxBarSize={20} />
                <Bar dataKey="actual" name="Giờ thực tế" fill="#6EE7B7" radius={[4, 4, 0, 0]} maxBarSize={20} />
              </BarChart>
            </ChartCard>

            <ChartCard title="Tình hình chấm công" subtitle={overview.periodLabel}>
              <PieChart>
                <Pie data={overview.charts.attendance} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2} stroke="none">
                  {overview.charts.attendance.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [`${v} ca`, n]} />
                <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-slate-600">{v}</span>} />
              </PieChart>
            </ChartCard>
          </div>
        )}

        {/* 3. THANH CÔNG CỤ */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="w-full sm:w-64">
            <select aria-label="Loại báo cáo" value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
              {REPORT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-36">
              <select aria-label="Khoảng ngày" value={period} onChange={(e) => setPeriod(e.target.value)} className={inputClass}>
                {PERIOD_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-44">
              <select aria-label="Role_Tag" value={roleTag} onChange={(e) => setRoleTag(e.target.value)} className={inputClass}>
                <option value="all">Tất cả Role_Tag</option>
                {roleTags.map((tag) => (
                  <option key={tag} value={tag}>
                    {tag}
                  </option>
                ))}
              </select>
            </div>

            <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
              Xóa bộ lọc
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="whitespace-nowrap"
              onClick={handleExport}
              disabled={exportDisabled}
              loading={exporting}
              icon={<Download size={16} />}
            >
              {exporting ? "Đang xuất..." : "Xuất Excel"}
            </Button>
          </div>
        </div>

        {/* Khoảng ngày tùy chọn */}
        {period === "range" && (
          <div className="mb-3 flex flex-wrap items-center gap-3 text-[14px] text-slate-700">
            <label className="flex items-center gap-2">
              <span className="font-medium">Từ ngày</span>
              <input type="date" value={fromDate} max={toDate || undefined} onChange={(e) => setFromDate(e.target.value)} className={`${inputClass} w-44`} />
            </label>
            <label className="flex items-center gap-2">
              <span className="font-medium">Đến ngày</span>
              <input type="date" value={toDate} min={fromDate || undefined} onChange={(e) => setToDate(e.target.value)} className={`${inputClass} w-44`} />
            </label>
          </div>
        )}

        {(rangeError || exportError) && (
          <p role="alert" className="mb-3 rounded-md border border-slate-300 bg-slate-50 px-4 py-2.5 text-[14px] text-slate-900">
            {rangeError || exportError}
          </p>
        )}

        {/* 4. BẢNG XEM TRƯỚC của loại báo cáo đang chọn */}
        {error && <ErrorMessage message={error} />}
        {(loadingOverview || loadingReport) && !error && <Loading />}
        {!loadingOverview && !loadingReport && !error && rangeError && (
          <p className="py-10 text-center text-[15px] text-slate-500">{rangeError}</p>
        )}

        {!loadingOverview && !loadingReport && !error && !rangeError && report && (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
              <p className="text-[14px] text-slate-600">
                Kỳ báo cáo: <span className="font-medium text-slate-900">{report.title} • {report.periodLabel}</span>
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <p className="text-[13px] text-slate-500">
                  {report.rows.length > PREVIEW_LIMIT
                    ? `Xem trước ${PREVIEW_LIMIT}/${report.rows.length} dòng đầu; file Excel gồm đầy đủ`
                    : "Xem trước dữ liệu sẽ xuất ra file Excel"}
                </p>
                <Link to={meta.to} className="text-[14px] font-medium text-blue-600 hover:underline">
                  {meta.link}
                </Link>
              </div>
            </div>

            {report.rows.length > 0 ? (
              <Table columns={preview.columns} rows={preview.rows} footer={preview.footer} maxHeight="min(60vh, 520px)" />
            ) : (
              <p className="px-4 py-10 text-center text-[15px] text-slate-500">Chưa có dữ liệu trong khoảng đã chọn.</p>
            )}

            {report.extraSheets?.length > 0 && (
              <p className="border-t border-slate-200 px-4 py-3 text-[13px] text-slate-500">
                File Excel còn có thêm các sheet dữ liệu biểu đồ: {report.extraSheets.map((s) => s.name).join(", ")}.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}