import { useState } from "react";
import { Download, RotateCcw } from "lucide-react";
import useReportData from "./hooks/useReportData";
import ReportStatsOverview from "./components/ReportStatsOverview";
import ReportChartsGrid from "./components/ReportChartsGrid";
import FilterBar from "./components/FilterBar";
import InsightList from "./components/InsightList";
import DataTable from "./components/DataTable";
import { exportCsv } from "./reportData";

const DEFAULT_FILTERS = { period: "month", from: "", to: "", category: "", priority: "", status: "", employeeId: "" };

export default function ReportPage() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const { report, loading, error, reload } = useReportData(filters);

  const handleFilterChange = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };
  const resetFilters = () => setFilters({ ...DEFAULT_FILTERS });

  return (
    <main className="rp">
      <style>{CSS}</style>
      <header className="rp-head">
        <div>
          <p className="rp-eyebrow">SMART SCHEDULING · MANAGER</p>
          <h1>Thống kê &amp; báo cáo</h1>
          <p className="rp-subtitle">Theo dõi hiệu quả lịch làm việc và cân bằng nguồn lực.</p>
        </div>
        <button className="rp-btn" type="button" onClick={() => exportCsv(report.rows)} disabled={loading || !report?.rows.length}>
          <Download size={16} aria-hidden="true" /> Xuất CSV
        </button>
      </header>

      <FilterBar filters={filters} onChange={handleFilterChange} onReset={resetFilters} />

      {error ? (
        <section className="rp-state" role="alert">
          <span className="rp-state-icon">!</span>
          <h2>Không tải được dữ liệu thống kê</h2>
          <p>{error}</p>
          <button className="rp-btn" type="button" onClick={reload}><RotateCcw size={15} /> Thử tải lại</button>
        </section>
      ) : loading && (!report || !report.rows.length) ? (
        <div className="rp-loading" role="status" aria-busy="true">
          <span className="rp-spinner" />
          <span>Đang tổng hợp dữ liệu lịch làm việc…</span>
        </div>
      ) : report && !report.rows.length ? (
        <section className="rp-state">
          <span className="rp-state-icon">⌕</span>
          <h2>Chưa có dữ liệu trong kỳ này</h2>
          <p>Thử đổi khoảng thời gian hoặc bỏ bớt bộ lọc danh mục, trạng thái và nhân viên.</p>
          <button className="rp-btn ghost" type="button" onClick={resetFilters}>Đặt lại bộ lọc</button>
        </section>
      ) : report ? (
        <div className={`rp-content${loading ? " is-refreshing" : ""}`} aria-busy={loading}>
          <p className="rp-period-label">Kỳ báo cáo: <strong>{report.range.label}</strong></p>
          <ReportStatsOverview summary={report.summary} prev={report.prev} />
          <ReportChartsGrid report={report} />
          <InsightList insights={report.insights} />
          <DataTable rows={report.rows} />
          <p className="rp-data-note">Dữ liệu minh họa hiện được tạo từ mock; hãy thay nguồn trong <code>fetchTasks</code> khi API lịch chi tiết sẵn sàng.</p>
        </div>
      ) : null}
    </main>
  );
}

const CSS = `
.rp{--rp-ink:#0F172A;--rp-muted:#64748B;--rp-panel:#fff;--rp-line:#E2E8F0;--rp-bg:#F4F7F9;--rp-accent:#2B9FCF;--rp-soft:#F8FAFC;display:flex;flex-direction:column;gap:18px;max-width:1480px;margin:0 auto;padding:24px;color:var(--rp-ink)}
.rp *{box-sizing:border-box}.rp h1,.rp h2,.rp p{margin:0}.rp h1{font-size:clamp(22px,2vw,28px);font-weight:750;letter-spacing:-.03em}.rp-eyebrow{margin-bottom:5px!important;color:#2B9FCF;font-size:10px;font-weight:700;letter-spacing:.13em}.rp-subtitle{margin-top:5px!important;color:var(--rp-muted);font-size:13px}.rp-head{display:flex;align-items:center;justify-content:space-between;gap:16px}.rp-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:38px;padding:8px 14px;border:1px solid #0F172A;border-radius:10px;background:#0F172A;color:#fff;font:inherit;font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer;transition:background .15s ease}.rp-btn:hover:not(:disabled){background:#1E293B}.rp-btn.ghost{border-color:var(--rp-line);background:#fff;color:var(--rp-ink)}.rp-btn.ghost:hover:not(:disabled){background:#F1F5F9}.rp-btn:disabled{opacity:.45;cursor:not-allowed}
.rp-filters{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px;padding:14px;border:1px solid var(--rp-line);border-radius:16px;background:var(--rp-panel);box-shadow:0 1px 2px #0f172a08}.rp-filters label{display:flex;min-width:132px;flex:1;flex-direction:column;gap:5px;color:var(--rp-muted);font-size:11px;font-weight:600}.rp-filters label span{padding-left:2px}.rp select,.rp input{min-height:38px;min-width:0;padding:7px 10px;border:1px solid var(--rp-line);border-radius:9px;background:var(--rp-panel);color:var(--rp-ink);font:inherit;font-size:12px}.rp input[type=date]{min-width:138px}.rp select:focus-visible,.rp input:focus-visible,.rp button:focus-visible{outline:2px solid var(--rp-accent);outline-offset:2px}
.rp-period-label{color:var(--rp-muted);font-size:12px}.rp-period-label strong{color:var(--rp-ink);font-weight:600}.rp-content{display:flex;flex-direction:column;gap:16px;transition:opacity .15s ease}.rp-content.is-refreshing{opacity:.58;pointer-events:none}
.rp-kpis{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}.rp-kpi{display:flex;min-width:0;min-height:132px;flex-direction:column;gap:9px;padding:15px;border:1px solid var(--rp-line);border-radius:16px;background:var(--rp-panel);box-shadow:0 1px 2px #0f172a08}.rp-kpi-top{display:flex;align-items:center;justify-content:space-between;gap:8px}.rp-kpi-label{color:var(--rp-muted);font-size:11px;font-weight:600}.rp-kpi-icon{display:grid;width:30px;height:30px;flex:none;place-items:center;border-radius:9px;background:#E9F5FA;color:#1781AB}.rp-kpi-value{overflow:hidden;color:var(--rp-ink);font-size:clamp(18px,1.8vw,23px);font-weight:750;letter-spacing:-.03em;text-overflow:ellipsis;white-space:nowrap}.rp-delta{margin-top:auto;color:var(--rp-muted);font-size:10px}.rp-delta.good{color:#16805D}.rp-delta.bad{color:#C2413A}
.rp-charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.rp-panel{min-width:0;padding:17px;border:1px solid var(--rp-line);border-radius:16px;background:var(--rp-panel);box-shadow:0 1px 2px #0f172a08}.rp-section-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:12px}.rp-section-heading h2,.rp-table-head h2{color:var(--rp-ink);font-size:14px;font-weight:700}.rp-section-heading p,.rp-table-head p{margin-top:3px;color:var(--rp-muted);font-size:11px}.rp-chart-viz{height:238px;width:100%}.rp-chart-wide{grid-column:1/-1}.rp-donut-layout{display:flex;min-height:238px;align-items:center;justify-content:center;gap:18px}.rp-donut{width:min(48%,190px);height:190px}.rp-legend{display:flex;min-width:130px;flex-direction:column;gap:10px;margin:0;padding:0;list-style:none;color:var(--rp-muted);font-size:11px}.rp-legend li{display:grid;grid-template-columns:10px 1fr auto;align-items:center;gap:7px}.rp-legend i{width:9px;height:9px;border-radius:3px}.rp-legend strong{color:var(--rp-ink);font-variant-numeric:tabular-nums}.rp-chart-note{margin-top:9px;color:var(--rp-muted);font-size:10px}.rp-heat-wrap{overflow-x:auto}.rp-heat{display:grid;grid-template-columns:34px repeat(12,minmax(26px,1fr));gap:4px;align-items:center;min-width:430px;text-align:center}.rp-heat-head{margin-bottom:5px;color:var(--rp-muted);font-size:9px}.rp-heat>strong{color:var(--rp-muted);font-size:10px}.rp-cell{display:grid;min-height:28px;place-items:center;border-radius:5px;color:#0F172A;font-size:10px;font-style:normal}.rp-empty-note{color:var(--rp-muted);font-size:12px}.rp-chart-card>.rp-empty-note{display:grid;height:238px;place-items:center}
.rp-insights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:0;padding:0;list-style:none}.rp-insights li{padding:11px 13px;border:1px solid #D9E8F5;border-left:3px solid #2B9FCF;border-radius:10px;background:#F7FBFD;color:#334155;font-size:12px;line-height:1.55}.rp-insights li.warn{border-color:#FDE7C7;border-left-color:#F4A261;background:#FFFBF5}.rp-insights li.danger{border-color:#F8D7D5;border-left-color:#E76F51;background:#FFFAF9}.rp-insight-badge{padding:4px 8px;border-radius:999px;background:#E9F5FA;color:#1781AB;font-size:10px;font-weight:600;white-space:nowrap}
.rp-table-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px}.rp-table-head input{width:min(320px,100%)}.rp-scroll{overflow-x:auto}.rp-table{width:100%;border-collapse:collapse;font-size:11px}.rp-table th,.rp-table td{padding:11px 9px;border-bottom:1px solid var(--rp-line);text-align:left;white-space:nowrap}.rp-table th{color:var(--rp-muted);font-size:10px;font-weight:600}.rp-table th button{all:unset;cursor:pointer}.rp-table tbody tr:hover{background:var(--rp-soft)}.rp-table td{color:#334155}.rp-table td:first-child{max-width:250px;overflow:hidden;text-overflow:ellipsis}.rp-conflict{margin-left:7px;color:#C2413A;font-size:9px}.rp-status{display:inline-flex;padding:4px 8px;border-radius:999px;background:#F1F5F9;color:#475569;font-size:10px;font-weight:600}.rp-status.done{background:#EAF7F0;color:#16805D}.rp-status.overdue,.rp-status.cancelled{background:#FFF0ED;color:#C2413A}.rp-status.doing{background:#FFF7E9;color:#B45309}.rp-pager{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:12px}.rp-pager .rp-empty-note{margin-right:auto}.rp-pager .rp-btn{min-height:32px;padding:5px 10px;font-size:11px}.rp-data-note{color:var(--rp-muted);font-size:10px}.rp-data-note code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}
.rp-state,.rp-loading{display:flex;min-height:240px;flex-direction:column;align-items:center;justify-content:center;gap:9px;padding:24px;border:1px dashed var(--rp-line);border-radius:16px;background:var(--rp-panel);text-align:center}.rp-state-icon{display:grid;width:34px;height:34px;place-items:center;border-radius:50%;background:#E9F5FA;color:#1781AB;font-size:18px;font-weight:700}.rp-state h2{font-size:15px}.rp-state p,.rp-loading{color:var(--rp-muted);font-size:12px}.rp-loading{flex-direction:row;min-height:180px;border-style:solid}.rp-spinner{width:17px;height:17px;border:2px solid #CBE3F0;border-top-color:#2B9FCF;border-radius:50%;animation:rp-spin .8s linear infinite}@keyframes rp-spin{to{transform:rotate(360deg)}}
@media(max-width:1100px){.rp-kpis{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:720px){.rp{gap:13px;padding:14px}.rp-head{align-items:flex-start}.rp-head>.rp-btn{padding:8px 10px;font-size:11px}.rp-filters label{min-width:calc(50% - 6px)}.rp-filters>.rp-btn{flex:1}.rp-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.rp-kpi{min-height:122px;padding:12px}.rp-charts{grid-template-columns:1fr;gap:10px}.rp-chart-wide{grid-column:auto}.rp-insights{grid-template-columns:1fr}.rp-panel{padding:13px}.rp-table-head{align-items:flex-start;flex-direction:column}.rp-table-head input{width:100%}}
@media(max-width:420px){.rp{padding:10px}.rp-head{flex-direction:column}.rp-head>.rp-btn{align-self:stretch}.rp-filters label{min-width:100%}.rp-kpi-value{font-size:18px}}
@media(prefers-color-scheme:dark){.rp{--rp-ink:#E2E8F0;--rp-muted:#94A3B8;--rp-panel:#1E293B;--rp-line:#334155;--rp-bg:#0F172A;--rp-soft:#172234}.rp .rp-btn.ghost{background:#1E293B;color:#E2E8F0}.rp .rp-kpi-icon{background:#153348;color:#7DD3FC}.rp .rp-insights li{background:#172B39;color:#CBD5E1}.rp .rp-insights li.warn{background:#33291B}.rp .rp-insights li.danger{background:#352321}.rp .rp-status{background:#334155;color:#CBD5E1}.rp .rp-status.done{background:#17372D;color:#86EFAC}.rp .rp-status.overdue,.rp .rp-status.cancelled{background:#3C2524;color:#FCA5A5}.rp .rp-status.doing{background:#3C321F;color:#FCD34D}.rp .rp-table td{color:#CBD5E1}.rp .rp-cell{color:#0F172A}}
@media(prefers-reduced-motion:reduce){.rp *{animation-duration:.01ms!important;transition-duration:.01ms!important}}
`;
