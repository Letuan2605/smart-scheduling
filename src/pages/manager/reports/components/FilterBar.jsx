import { CATEGORIES, PERIODS, PRIORITIES, REPORT_EMPLOYEES, STATUS_LABEL } from "../reportData";

export default function FilterBar({ filters, onChange, onReset }) {
  const set = (key) => (event) => onChange(key, event.target.value);

  return (
    <section className="rp-filters" aria-label="Bộ lọc thống kê">
      <label>
        <span>Khoảng thời gian</span>
        <select value={filters.period} onChange={set("period")}>
          {PERIODS.map((period) => <option key={period.value} value={period.value}>{period.label}</option>)}
        </select>
      </label>
      {filters.period === "custom" && (
        <>
          <label><span>Từ ngày</span><input type="date" value={filters.from} onChange={set("from")} /></label>
          <label><span>Đến ngày</span><input type="date" value={filters.to} onChange={set("to")} /></label>
        </>
      )}
      <label>
        <span>Danh mục</span>
        <select value={filters.category} onChange={set("category")}>
          <option value="">Tất cả danh mục</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>
      <label>
        <span>Ưu tiên</span>
        <select value={filters.priority} onChange={set("priority")}>
          <option value="">Mọi mức ưu tiên</option>
          {PRIORITIES.map((priority) => <option key={priority} value={priority}>{priority}</option>)}
        </select>
      </label>
      <label>
        <span>Trạng thái</span>
        <select value={filters.status} onChange={set("status")}>
          <option value="">Mọi trạng thái</option>
          {Object.entries(STATUS_LABEL).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label>
        <span>Nhân viên</span>
        <select value={filters.employeeId} onChange={set("employeeId")}>
          <option value="">Tất cả nhân viên</option>
          {REPORT_EMPLOYEES.map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}
        </select>
      </label>
      <button className="rp-btn ghost" type="button" onClick={onReset}>Đặt lại</button>
    </section>
  );
}
