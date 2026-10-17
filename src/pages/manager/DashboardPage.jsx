import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Clock, Wallet, AlarmClock, UserX, Users } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getDashboardStats, subscribeDashboard } from "../../services/dashboardService";
import { getEmployeeOptions } from "../../services/workHoursService";
import Loading from "../../components/Loading";
import ErrorMessage from "../../components/ErrorMessage";
import Table from "../../components/Table";
import Button from "../../components/Button";
import AssistantPanel from "./assistant/AssistantPanel";
import { inputClass } from "../../components/FilterBar";
import { Avatar, StatusPill, RowActions } from "../../components/Tablekit";
import { PageCard, StatStrip, PeriodControl, DateRangeInputs, ExportButton, Alert, roleLabel } from "../../components/PageKit";
import { STATUS_VI, STATUS_HEX } from "./attendance/AttendanceDetailModal";

// US27 - Dashboard quản lý (+ US28: Xuất Excel)
// Cùng bố cục với Chấm công / Giờ làm / Bảng lương: khung trắng (PageKit) -> ô số liệu -> thanh công cụ -> các khối nội dung.
// Có khung hỏi nhanh Trợ lý AI (assistant/AssistantPanel) trả lời ngay trong trang.
// Số liệu cùng nguồn với Tổng hợp giờ làm (US13): mocks/workHours.js -> mocks/dashboardStats.js.

// ---------- hằng số ----------
const PERIODS = [
  { value: "week", label: "Tuần này" },
  { value: "month", label: "Tháng này" },
  { value: "range", label: "Tùy chọn" },
];
const SHIFT_OPTIONS = ["Sáng", "Chiều", "Tối"];
const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

const SHIFT_STYLE = {
  "Sáng": { bg: "#e0f2fe", fg: "#0369a1", dot: "#0ea5e9" },
  "Chiều": { bg: "#e0e7ff", fg: "#3730a3", dot: "#6366f1" },
  "Tối": { bg: "#ede9fe", fg: "#5b21b6", dot: "#8b5cf6" },
};

// Màu biểu đồ trung tính, trạng thái dùng đúng màu của trang Chấm công
const C = { grid: "#e2e8f0", muted: "#64748b", ink: "#0f172a", soft: "#cbd5e1", main: "#334155" };
const AXIS_TICK = { fill: C.muted, fontSize: 12 };
const TOOLTIP_STYLE = { borderRadius: 10, border: "none", background: C.ink, boxShadow: "0 8px 24px rgba(15,23,42,0.18)", fontSize: 12.5 };
const TOOLTIP_TEXT = { itemStyle: { color: "#fff" }, labelStyle: { color: "#fff" } };

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (d) => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const fmtNum = (n) => n.toLocaleString("vi-VN");
const fmtMoney = (n) => `${fmtNum(n)} ₫`;

// ---------- thành phần dùng trong trang ----------
// Khối nội dung (biểu đồ, lịch tuần...) nằm trong khung chính
function Block({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`flex flex-col rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold text-slate-900">{title}</h2>
          {subtitle && <p className="mt-0.5 text-[13px] text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function TodoItem({ to, label, count }) {
  const has = count > 0;
  return (
    <Link to={to} className="flex items-center justify-between gap-3 rounded-lg px-2.5 py-2.5 text-[14px] text-slate-900 transition-colors hover:bg-slate-50">
      <span className="flex items-center gap-2.5">
        <span className={`h-2 w-2 rounded-full ${has ? "bg-rose-500" : "bg-slate-300"}`} />
        {label}
      </span>
      <span className={`min-w-[30px] rounded-md px-2 py-0.5 text-center text-[12px] font-semibold tabular-nums ${has ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-500"}`}>
        {count}
      </span>
    </Link>
  );
}

function TodoBlock({ todo, className = "" }) {
  return (
    <Block title="Cần xử lý" subtitle="Bấm vào từng mục để xử lý" className={className}>
      <div className="flex flex-1 flex-col justify-between gap-1">
        <TodoItem to="/manager/leave" label="Đơn xin nghỉ chờ duyệt" count={todo.pendingLeave} />
        <TodoItem to="/manager/shift-exchange" label="Yêu cầu đổi ca chờ duyệt" count={todo.pendingExchange} />
        <TodoItem to="/manager/open-shifts" label="Ca còn thiếu người" count={todo.understaffed} />
      </div>
    </Block>
  );
}

// ---------- trang chính ----------
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [period, setPeriod] = useState("month");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [shiftName, setShiftName] = useState("all");
  const [roleTag, setRoleTag] = useState("all");

  const [roleTags, setRoleTags] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  const canClear = period !== "month" || fromDate !== "" || toDate !== "" || shiftName !== "all" || roleTag !== "all";
  const resetFilters = () => {
    setPeriod("month");
    setFromDate("");
    setToDate("");
    setShiftName("all");
    setRoleTag("all");
    setExportError("");
  };

  const rangeError = useMemo(() => {
    if (period !== "range") return "";
    if (!fromDate || !toDate) return "Chọn đủ Từ ngày và Đến ngày để xem dữ liệu.";
    if (fromDate > toDate) return "“Từ ngày” không được lớn hơn “Đến ngày”.";
    return "";
  }, [period, fromDate, toDate]);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    getEmployeeOptions()
      .then((o) => setRoleTags(o.roleTags))
      .catch(() => setRoleTags([]));

    const unsub = subscribeDashboard(() => {
      getEmployeeOptions()
        .then((o) => setRoleTags(o.roleTags))
        .catch(() => {});
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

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
    getDashboardStats({ period, from: fromDate, to: toDate, roleTag, shiftName })
      .then((d) => !cancelled && setData(d))
      .catch(() => !cancelled && setError("Không tải được dữ liệu Dashboard. Vui lòng tải lại trang."))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [period, fromDate, toDate, roleTag, shiftName, rangeError, refreshKey]);

  // US28 - Xuất Excel: số liệu các thẻ + dữ liệu đằng sau biểu đồ
  const handleExportExcel = () => {
    if (!data || data.empty) return;
    setExporting(true);
    setExportError("");
    try {
      const c = data.cards;
      const meta = [
        ["Smart Scheduling - Báo cáo Dashboard quản lý"],
        [`Kỳ báo cáo: ${data.periodLabel}`],
        [`Bộ lọc: Ca - ${shiftName === "all" ? "Tất cả" : shiftName}; Vai trò - ${roleTag === "all" ? "Tất cả" : roleLabel(roleTag)}`],
        [`Ngày xuất: ${fmtDate(new Date())}`],
        [`Người xuất: ${user?.name ?? ""}`],
        [],
      ];
      const sheet = (rows, cols, moneyCols = []) => {
        const ws = XLSX.utils.aoa_to_sheet(rows);
        ws["!cols"] = cols.map((wch) => ({ wch }));
        moneyCols.forEach((col) => {
          for (let r = 0; r < rows.length; r++) {
            const cell = ws[XLSX.utils.encode_cell({ r, c: col })];
            if (cell && cell.t === "n") cell.z = "#,##0";
          }
        });
        return ws;
      };

      const wb = XLSX.utils.book_new();
      const metrics = [
        ["Chỉ số", "Giá trị"],
        ["Tổng giờ theo lịch (giờ)", c.scheduledHours],
        ["Tổng giờ thực tế (giờ)", c.actualHours],
        ["Tổng chi phí lương (VND)", c.payrollCost],
        ["Tỷ lệ đi trễ (%)", c.lateRate],
        ["Tỷ lệ vắng (%)", c.absentRate],
        ["Tỷ lệ lấp đầy ca (%)", c.fillRate],
      ];
      const ws1 = sheet([...meta, ...metrics], [34, 18]);
      ws1["!merges"] = [0, 1, 2, 3, 4].map((r) => ({ s: { r, c: 0 }, e: { r, c: 1 } }));
      XLSX.utils.book_append_sheet(wb, ws1, "Chi so");
      XLSX.utils.book_append_sheet(
        wb,
        sheet([["Nhân viên", "Giờ theo lịch", "Giờ thực tế"], ...data.hoursPerEmployee.map((r) => [r.name, r.scheduled, r.actual])], [26, 16, 16]),
        "Gio theo nhan vien"
      );
      XLSX.utils.book_append_sheet(
        wb,
        sheet([["Kỳ", "Chi phí lương (VND)"], ...data.costPerBucket.map((r) => [r.label, r.cost])], [18, 22], [1]),
        "Chi phi luong"
      );
      XLSX.utils.book_append_sheet(
        wb,
        sheet([["Trạng thái", "Số ca"], ...data.attendance.map((r) => [STATUS_VI[r.name] ?? r.name, r.value])], [20, 12]),
        "Cham cong"
      );
      XLSX.utils.book_append_sheet(
        wb,
        sheet([["Ca", "Vị trí cần", "Vị trí đã đủ", "Tỷ lệ lấp đầy (%)"], ...data.fillByShift.map((r) => [r.shift, r.required, r.filled, r.rate])], [12, 14, 14, 18]),
        "Lap day ca"
      );

      const d = new Date();
      XLSX.writeFile(wb, `dashboard_${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.xlsx`);
    } catch {
      setExportError("Không tạo được file Excel. Vui lòng thử lại.");
    } finally {
      setExporting(false);
    }
  };

  const c = data?.cards;
  const todayIdx = (new Date().getDay() + 6) % 7; // 0 = Thứ 2
  const attendanceTotal = data ? data.attendance.reduce((a, r) => a + r.value, 0) : 0;
  const exportDisabled = !data || data.empty || exporting || !!rangeError;
  const costUnit = data?.costPerBucket?.[0]?.label?.startsWith("Tuần") ? "tuần" : "ngày";

  // ---------- ô số liệu tóm tắt ----------
  const showStats = !!data && !data.empty && !rangeError && !error;
  const hoursPct = showStats && c.scheduledHours > 0 ? Math.round((c.actualHours / c.scheduledHours) * 1000) / 10 : 0;
  const statItems = showStats
    ? [
        { key: "hours", icon: <Clock size={18} strokeWidth={1.8} />, label: "Giờ làm thực tế", value: `${fmtNum(c.actualHours)}h`, note: `${fmtNum(hoursPct)}% / ${fmtNum(c.scheduledHours)}h theo lịch` },
        { key: "cost", icon: <Wallet size={18} strokeWidth={1.8} />, label: "Chi phí lương", value: fmtMoney(c.payrollCost), note: `${fmtNum(c.totalShifts)} ca` },
        { key: "late", icon: <AlarmClock size={18} strokeWidth={1.8} />, dot: STATUS_HEX.Late, label: "Tỷ lệ đi trễ", value: `${fmtNum(c.lateRate)}%`, note: `${c.lateCount}/${c.totalShifts} ca` },
        { key: "absent", icon: <UserX size={18} strokeWidth={1.8} />, dot: STATUS_HEX.Absent, label: "Tỷ lệ vắng", value: `${fmtNum(c.absentRate)}%`, note: `${c.absentCount}/${c.totalShifts} ca` },
        { key: "fill", icon: <Users size={18} strokeWidth={1.8} />, dot: STATUS_HEX["On-Time"], label: "Lấp đầy ca", value: `${fmtNum(c.fillRate)}%`, note: `${c.fillFilled}/${c.fillRequired} vị trí` },
      ]
    : null;

  // ---------- gợi ý cho Trợ lý AI (theo số liệu đang xem) ----------
  const suggestions = [
    "Tóm tắt tình hình kỳ này",
    ...(data && !data.empty && c.lateRate > 0 ? [`Vì sao tỷ lệ đi trễ là ${fmtNum(c.lateRate)}%?`] : []),
    ...(data && data.todo.understaffed > 0 ? [`Có ${data.todo.understaffed} ca thiếu người, nên xếp ai?`] : []),
    "Nhân viên nào làm thấp hơn lịch nhiều nhất?",
  ];

  // ---------- bảng ca thiếu người ----------
  const understaffedColumns = [
    { key: "date", label: "Ngày", className: "whitespace-nowrap", render: (r) => r.date },
    { key: "shift", label: "Ca", className: "whitespace-nowrap", render: (r) => r.shift },
    { key: "roleTag", label: "Vai trò", className: "whitespace-nowrap", render: (r) => roleLabel(r.roleTag) },
    { key: "required", label: "Cần", align: "right", className: "tabular-nums", render: (r) => r.required },
    { key: "assigned", label: "Đã xếp", align: "right", className: "tabular-nums", render: (r) => r.assigned },
    { key: "missing", label: "Thiếu", render: (r) => <StatusPill hex={STATUS_HEX.Absent}>Thiếu {r.missing}</StatusPill> },
    {
      key: "actions",
      label: "",
      align: "right",
      render: () => <RowActions label="Thao tác với ca thiếu người" items={[{ label: "Tạo ca trực mở", onClick: () => navigate("/manager/open-shifts") }]} />,
    },
  ];

  return (
    <PageCard
      title="Tổng quan"
      subtitle="Theo dõi giờ làm, chi phí lương, chấm công và ca còn thiếu người."
      actions={
        <PeriodControl label="Khoảng ngày" options={PERIODS} value={period} onChange={setPeriod}>
          {period === "range" ? (
            <DateRangeInputs from={fromDate} to={toDate} onFrom={setFromDate} onTo={setToDate} />
          ) : (
            <span className="whitespace-nowrap tabular-nums">{data?.periodLabel ?? "—"}</span>
          )}
        </PeriodControl>
      }
      stats={statItems && <StatStrip items={statItems} compact />}
    >
      {/* THANH CÔNG CỤ */}
      <div className="flex flex-wrap items-center justify-end gap-2 py-4">
        <div className="w-44">
          <select aria-label="Ca" value={shiftName} onChange={(e) => setShiftName(e.target.value)} className={inputClass}>
            <option value="all">Tất cả ca</option>
            {SHIFT_OPTIONS.map((sn) => (
              <option key={sn} value={sn}>
                {sn}
              </option>
            ))}
          </select>
        </div>
        <div className="w-48">
          <select aria-label="Vai trò" value={roleTag} onChange={(e) => setRoleTag(e.target.value)} className={inputClass}>
            <option value="all">Tất cả vai trò</option>
            {roleTags.map((t) => (
              <option key={t} value={t}>
                {roleLabel(t)}
              </option>
            ))}
          </select>
        </div>
        <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
          Xóa bộ lọc
        </Button>
        <ExportButton onClick={handleExportExcel} disabled={exportDisabled} loading={exporting} />
      </div>

      {(rangeError || exportError) && <Alert tone="error">{rangeError || exportError}</Alert>}
      {error && <ErrorMessage message={error} />}
      {loading && !data && !error && <Loading />}

      {data && !error && (
        <div className={`space-y-5 pb-2 transition-opacity ${loading ? "pointer-events-none opacity-50" : ""}`} aria-busy={loading}>
          {/* Hỏi nhanh Trợ lý AI (trả lời ngay tại đây) */}
          <AssistantPanel suggestions={suggestions} />

          {data.empty ? (
            <>
              <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
                <p className="text-[16px] font-semibold text-slate-900">Chưa có dữ liệu trong khoảng đã chọn</p>
                <p className="mt-1 text-[14px] text-slate-500">Thử chọn kỳ khác hoặc bỏ bớt bộ lọc ca / vai trò.</p>
              </div>
              <TodoBlock todo={data.todo} />
            </>
          ) : (
            <>
              {/* Hàng 1: hai biểu đồ giờ và tiền */}
              <div className="grid gap-5 lg:grid-cols-2">
                <Block title="Giờ theo lịch so với giờ thực tế" subtitle="Số giờ được xếp lịch và số giờ thực sự làm của từng nhân viên">
                  <div className="overflow-x-auto">
                  <div className="h-64" style={{ minWidth: data.hoursPerEmployee.length * 56 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.hoursPerEmployee} barGap={4}>
                        <CartesianGrid stroke={C.grid} vertical={false} />
                        <XAxis dataKey="name" tick={AXIS_TICK} tickLine={false} axisLine={false} interval={0} tickFormatter={(v) => v.split(" ").slice(-1)[0]} />
                        <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={34} />
                        <Tooltip cursor={{ fill: "#f8fafc" }} contentStyle={TOOLTIP_STYLE} {...TOOLTIP_TEXT} formatter={(v) => `${fmtNum(v)} giờ`} />
                        <Legend verticalAlign="top" align="right" iconType="circle" iconSize={8} height={32} formatter={(v) => <span className="text-[12.5px] text-slate-600">{v}</span>} />
                        <Bar dataKey="scheduled" name="Theo lịch" fill={C.soft} radius={[5, 5, 0, 0]} maxBarSize={22} />
                        <Bar dataKey="actual" name="Thực tế" fill={C.main} radius={[5, 5, 0, 0]} maxBarSize={22} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  </div>
                </Block>

                <Block title="Chi phí lương theo kỳ" subtitle={`Tiền lương tính từ giờ thực tế, chia theo ${costUnit}`}>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={data.costPerBucket}>
                        <defs>
                          <linearGradient id="costFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={C.main} stopOpacity={0.18} />
                            <stop offset="100%" stopColor={C.main} stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke={C.grid} vertical={false} />
                        <XAxis dataKey="label" tick={AXIS_TICK} tickLine={false} axisLine={false} />
                        <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={44} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                        <Tooltip cursor={{ stroke: C.soft }} contentStyle={TOOLTIP_STYLE} {...TOOLTIP_TEXT} formatter={(v) => [fmtMoney(v), "Chi phí lương"]} />
                        <Area type="monotone" dataKey="cost" stroke={C.main} strokeWidth={2} fill="url(#costFill)" activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2, fill: C.main }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </Block>
              </div>

              {/* Hàng 2: chấm công, lấp đầy ca, cần xử lý - ba khối cao bằng nhau */}
              <div className="grid gap-5 lg:grid-cols-3">
                <Block title="Tình hình chấm công" subtitle="Số ca theo trạng thái">
                  <div className="flex flex-1 items-center gap-4">
                    <div className="relative h-[140px] w-[140px] shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={data.attendance} dataKey="value" nameKey="name" innerRadius={46} outerRadius={66} paddingAngle={2} stroke="none">
                            {data.attendance.map((r) => (
                              <Cell key={r.name} fill={STATUS_HEX[r.name] ?? "#94a3b8"} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={TOOLTIP_STYLE} {...TOOLTIP_TEXT} formatter={(v, n) => [`${v} ca`, STATUS_VI[n] ?? n]} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
                        <div>
                          <p className="text-[20px] font-bold leading-none tabular-nums text-slate-900">{fmtNum(attendanceTotal)}</p>
                          <p className="mt-0.5 text-[12px] text-slate-500">ca</p>
                        </div>
                      </div>
                    </div>
                    <ul className="min-w-0 flex-1 space-y-2">
                      {data.attendance.map((r) => {
                        const share = attendanceTotal ? Math.round((r.value / attendanceTotal) * 1000) / 10 : 0;
                        return (
                          <li key={r.name} className="flex items-center justify-between gap-2 text-[13px] text-slate-900">
                            <span className="flex items-center gap-2">
                              <span className="h-2.5 w-2.5 rounded-full" style={{ background: STATUS_HEX[r.name] ?? "#94a3b8" }} />
                              {STATUS_VI[r.name] ?? r.name}
                            </span>
                            <span className="tabular-nums text-slate-500">
                              <b className="font-semibold text-slate-900">{r.value}</b> • {fmtNum(share)}%
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </Block>

                <Block title="Tỷ lệ lấp đầy ca" subtitle="Vị trí đã đủ người trên vị trí cần">
                  <div className="min-h-[150px] flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.fillByShift} margin={{ top: 8, right: 4, left: -8, bottom: 0 }}>
                        <CartesianGrid stroke={C.grid} vertical={false} />
                        <XAxis dataKey="shift" tick={AXIS_TICK} tickLine={false} axisLine={false} tickFormatter={(v) => `Ca ${v.toLowerCase()}`} />
                        <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} width={40} domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(v) => `${v}%`} />
                        <Tooltip
                          cursor={{ fill: "#f8fafc" }}
                          contentStyle={TOOLTIP_STYLE}
                          {...TOOLTIP_TEXT}
                          labelFormatter={(v) => `Ca ${String(v).toLowerCase()}`}
                          formatter={(v, n, item) => [`${fmtNum(v)}% (${item.payload.filled}/${item.payload.required} vị trí)`, "Lấp đầy"]}
                        />
                        <Bar dataKey="rate" radius={[5, 5, 0, 0]} maxBarSize={36}>
                          {data.fillByShift.map((r) => (
                            <Cell key={r.shift} fill={(SHIFT_STYLE[r.shift] ?? SHIFT_STYLE["Chiều"]).dot} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Block>

                <TodoBlock todo={data.todo} />
              </div>
            </>
          )}

          {/* Lịch làm việc tuần này (không phụ thuộc kỳ đang lọc, có lọc ca / vai trò) */}
          <Block
            title="Lịch làm việc tuần này"
            subtitle={`${data.weekLabel} • ${data.schedule.length} nhân viên`}
            action={
              <div className="hidden items-center gap-3 text-[13px] text-slate-600 sm:flex">
                {SHIFT_OPTIONS.map((s) => (
                  <span key={s} className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: SHIFT_STYLE[s].dot }} />
                    {s}
                  </span>
                ))}
              </div>
            }
          >
            {/* Nhiều nhân viên: khung cao tối đa 380px và cuộn; hàng ngày và cột tên được ghim */}
            <div className="max-h-[380px] overflow-auto">
              <table className="w-full min-w-[640px] border-separate border-spacing-x-1 border-spacing-y-1.5">
                <thead>
                  <tr>
                    <th className="sticky left-0 top-0 z-20 w-48 bg-white" />
                    {DAYS.map((d, i) => (
                      <th key={d} className="sticky top-0 z-10 bg-white pb-1 text-center text-[13px] font-medium">
                        <span className={i === todayIdx ? "rounded-full bg-slate-900 px-2.5 py-1 font-semibold text-white" : "text-slate-500"}>
                          {i === todayIdx ? "Hôm nay" : d}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.schedule.map((row) => (
                    <tr key={row.employee}>
                      <td className="sticky left-0 z-10 bg-white pr-2">
                        <span className="flex items-center gap-2.5">
                          <Avatar name={row.employee} />
                          <span className="truncate text-[14px] font-medium text-slate-900">{row.employee}</span>
                        </span>
                      </td>
                      {row.shifts.map((s, i) => {
                        const st = s ? SHIFT_STYLE[s] : null;
                        return (
                          <td
                            key={i}
                            className={`rounded-lg px-1.5 py-2 text-center text-[13px] font-medium ${i === todayIdx && !s ? "bg-slate-50" : ""}`}
                            style={st ? { background: st.bg, color: st.fg } : { color: "#cbd5e1" }}
                          >
                            {s ?? "—"}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Block>

          {/* Ca thiếu người (14 ngày tới) */}
          <Block title="Ca còn thiếu người" subtitle="14 ngày tới, không phụ thuộc kỳ đang lọc">
            {data.understaffed.length === 0 ? (
              <p className="py-8 text-center text-[14px] text-slate-500">Các ca trong 14 ngày tới đều đã đủ người.</p>
            ) : (
              <Table variant="clean" minWidth={640} maxHeight={360} columns={understaffedColumns} rows={data.understaffed} />
            )}
          </Block>
        </div>
      )}
    </PageCard>
  );
}