// US09 - Trang Quản lý Khả năng làm việc của nhân viên (Chuẩn theo UI_RULES)
import { useEffect, useMemo } from "react";
import {
  PageCard,
  StatStrip,
  Toolbar,
  SearchInput,
  StatusTabs,
  Pagination,
  inputClass,
} from "../../../components/PageKit";
import Button from "../../../components/Button";
import { usePagination } from "../../../hooks/usePagination";
import { useAvailabilityData } from "./hooks/useAvailabilityData";
import { ROLE_OPTIONS, STATUS_TABS, buildAvailabilityStats } from "./availabilityShared.jsx";
import AvailabilityTable from "./components/AvailabilityTable";
import AvailabilityHeaderActions from "./components/AvailabilityHeaderActions";
import EmployeeDetailModal from "./components/EmployeeDetailModal";

export default function AvailabilityPage() {
  const {
    weekMonday,
    weekLabel,
    days,
    shifts,
    employees,
    summary,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    statusFilter,
    setStatusFilter,
    canClear,
    resetFilters,
    selectedEmp,
    setSelectedEmp,
    handlePrevWeek,
    handleNextWeek,
  } = useAvailabilityData();

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    pagedItems: pageEmployees,
    resetPage,
  } = usePagination(employees, 7);

  useEffect(() => {
    resetPage();
  }, [search, roleFilter, statusFilter, weekMonday]); // eslint-disable-line react-hooks/exhaustive-deps

  const statItems = useMemo(() => buildAvailabilityStats(summary), [summary]);

  const statusCounts = useMemo(
    () => ({
      all: summary.totalEmployees,
      registered: summary.registeredCount,
      unregistered: summary.unregisteredCount,
    }),
    [summary]
  );

  const legend = (
    <>
      <span className="font-semibold text-slate-700">Ca:</span>
      {shifts.map((s) => (
        <span key={s.name} className="font-medium text-slate-700">
          {s.name} ({s.start} - {s.end})
        </span>
      ))}
      <span className="text-slate-300">|</span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />
        Rảnh
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" />
        Bận
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-2.5 w-2.5 rounded-sm bg-slate-300" />
        Chưa đăng ký
      </span>
    </>
  );

  return (
    <PageCard
      title="Khả năng làm việc"
      subtitle="Xem tổng hợp lịch rảnh đã đăng ký của nhân viên theo tuần phục vụ xếp lịch tự động."
      actions={
        <AvailabilityHeaderActions
          weekMonday={weekMonday}
          weekLabel={weekLabel}
          onPrevWeek={handlePrevWeek}
          onNextWeek={handleNextWeek}
        />
      }
      stats={<StatStrip items={statItems} />}
    >
      <div>
        <Toolbar
          left={
            <StatusTabs
              tabs={STATUS_TABS}
              value={statusFilter}
              onChange={setStatusFilter}
              counts={statusCounts}
            />
          }
          right={
            <>
              <div className="w-64">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Tìm nhân viên theo tên, mã NV..."
                />
              </div>
              <div className="w-40">
                <select
                  aria-label="Lọc theo vai trò"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className={inputClass}
                >
                  {ROLE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {canClear && (
                <Button type="button" variant="ghost" size="md" onClick={resetFilters}>
                  Xóa bộ lọc
                </Button>
              )}
            </>
          }
        />

        <AvailabilityTable
          days={days}
          shifts={shifts}
          employees={pageEmployees}
          onSelectEmployee={setSelectedEmp}
          legend={legend}
        />

        {employees.length > 0 && (
          <Pagination
            page={page}
            pageCount={pageCount}
            pageSize={pageSize}
            total={employees.length}
            onPage={setPage}
            onPageSize={setPageSize}
            unit="nhân viên"
          />
        )}
      </div>

      <EmployeeDetailModal
        employee={selectedEmp}
        onClose={() => setSelectedEmp(null)}
      />
    </PageCard>
  );
}
