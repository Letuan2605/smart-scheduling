import { useMemo, useState } from "react";
import { REPORT_EMPLOYEES, STATUS_LABEL } from "../reportData";

const PAGE_SIZE = 8;
const COLUMNS = [
  { key: "title", label: "Lịch / công việc" },
  { key: "employeeId", label: "Nhân viên" },
  { key: "category", label: "Danh mục" },
  { key: "priority", label: "Ưu tiên" },
  { key: "start", label: "Bắt đầu" },
  { key: "planned", label: "Kế hoạch (giờ)" },
  { key: "actual", label: "Thực tế (giờ)" },
  { key: "status", label: "Trạng thái" },
];
const EMPLOYEE_NAMES = Object.fromEntries(REPORT_EMPLOYEES.map((employee) => [employee.id, employee.name]));

function valueForSort(row, key) {
  if (key === "employeeId") return EMPLOYEE_NAMES[row.employeeId] || row.employeeId;
  if (key === "start") return new Date(row.start).getTime();
  return row[key];
}

export default function DataTable({ rows }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState({ key: "start", direction: "desc" });
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase("vi");
    const matched = term
      ? rows.filter((row) => `${row.title} ${row.category} ${EMPLOYEE_NAMES[row.employeeId] || ""}`.toLocaleLowerCase("vi").includes(term))
      : rows;
    const direction = sort.direction === "asc" ? 1 : -1;
    return [...matched].sort((a, b) => {
      const first = valueForSort(a, sort.key);
      const second = valueForSort(b, sort.key);
      return (first > second ? 1 : first < second ? -1 : 0) * direction;
    });
  }, [rows, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const toggleSort = (key) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === "asc" ? "desc" : "asc",
  }));

  return (
    <section className="rp-panel">
      <div className="rp-table-head">
        <div>
          <h2>Chi tiết lịch</h2>
          <p>Danh sách công việc theo bộ lọc hiện tại</p>
        </div>
        <input
          type="search"
          placeholder="Tìm lịch, danh mục hoặc nhân viên"
          aria-label="Tìm lịch"
          value={query}
          onChange={(event) => { setQuery(event.target.value); setPage(1); }}
        />
      </div>
      <div className="rp-scroll">
        <table className="rp-table">
          <thead>
            <tr>{COLUMNS.map((column) => (
              <th key={column.key} aria-sort={sort.key === column.key ? (sort.direction === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" onClick={() => toggleSort(column.key)}>
                  {column.label}{sort.key === column.key ? (sort.direction === "asc" ? " ↑" : " ↓") : ""}
                </button>
              </th>
            ))}</tr>
          </thead>
          <tbody>
            {visible.map((row) => (
              <tr key={row.id}>
                <td>{row.title}{row.conflict ? <span className="rp-conflict">Trùng lịch</span> : null}</td>
                <td>{EMPLOYEE_NAMES[row.employeeId] || row.employeeId || "—"}</td>
                <td>{row.category}</td>
                <td>{row.priority}</td>
                <td>{new Date(row.start).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short", hour12: false })}</td>
                <td>{row.planned}</td>
                <td>{row.actual || "—"}</td>
                <td><span className={`rp-status ${row.status}`}>{STATUS_LABEL[row.status] || row.status}</span></td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={COLUMNS.length} className="rp-empty-note">Không có lịch nào khớp từ khóa.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="rp-pager">
        <span className="rp-empty-note">{filtered.length} lịch · Trang {currentPage}/{pageCount}</span>
        <button className="rp-btn ghost" type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>Trước</button>
        <button className="rp-btn ghost" type="button" disabled={currentPage >= pageCount} onClick={() => setPage(currentPage + 1)}>Sau</button>
      </div>
    </section>
  );
}
