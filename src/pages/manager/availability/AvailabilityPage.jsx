// =============================================================================
// FILE NÀY LÀM GÌ: Màn hình Quản lý Khả năng làm việc của nhân viên theo tuần
// Tầng: Trang giao diện (Page)
// Liên quan: US09 (Quản lý Khả năng làm việc)
// =============================================================================

import { useState, useEffect, useMemo } from "react";
import {
  PageCard,
  Toolbar,
  SearchInput,
  StatusTabs,
  Pagination,
  inputClass,
} from "../../../components/PageKit";
import { usePagination } from "../../../hooks/usePagination";
import { getNow, mondayOf, startOfDay, addDays, toISO } from "../../../mocks/dateUtils.js";
import { getWeeklyStaffAvailability, subscribeAvailability } from "../../../services/availabilityService.js";
import { ROLE_OPTIONS, STATUS_TABS } from "./availabilityHelpers.js";
import AvailabilityTable from "./components/AvailabilityTable";
import AvailabilityHeaderActions from "./components/AvailabilityHeaderActions";
import EmployeeDetailModal from "./components/EmployeeDetailModal";

export default function AvailabilityPage() {
  // Mặc định xem tuần kế tiếp (Next Week)
  const [weekMonday, setWeekMonday] = useState(() => {
    const now = getNow();
    const currentMonday = mondayOf(startOfDay(now));
    return toISO(addDays(currentMonday, 7));
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [, setRefreshKey] = useState(0);

  // Lắng nghe thay đổi dữ liệu từ Sổ cái SSOT (db.js)
  useEffect(() => {
    const unsub = subscribeAvailability(() => {
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  // Đọc trực tiếp dữ liệu theo tuần đang chọn từ Service SSOT
  const data = getWeeklyStaffAvailability(weekMonday);
  const weekLabel = data?.weekLabel || "";
  const days = data?.days || [];
  const shifts = data?.shifts || [];

  /** Điều hướng xem tuần trước */
  const handlePrevWeek = () => {
    const prev = addDays(new Date(weekMonday), -7);
    setWeekMonday(toISO(prev));
  };

  /** Điều hướng xem tuần kế tiếp */
  const handleNextWeek = () => {
    const next = addDays(new Date(weekMonday), 7);
    setWeekMonday(toISO(next));
  };

  // Lọc danh sách nhân viên theo trạng thái đăng ký, ô tìm kiếm và Role_Tag
  const filteredEmployees = useMemo(() => {
    if (!data?.employees) return [];
    return data.employees.filter((emp) => {
      if (statusFilter === "registered" && !emp.registered) return false;
      if (statusFilter === "unregistered" && emp.registered) return false;
      if (roleFilter !== "all" && emp.roleTag !== roleFilter) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchName = emp.name.toLowerCase().includes(q);
        const matchId = emp.id.toLowerCase().includes(q);
        if (!matchName && !matchId) return false;
      }
      return true;
    });
  }, [data, search, roleFilter, statusFilter]);

  const canClear = search.trim() !== "" || roleFilter !== "all" || statusFilter !== "all";

  /** Khôi phục bộ lọc về mặc định */
  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    pageCount,
    pagedItems: pageEmployees,
    resetPage,
  } = usePagination(filteredEmployees, 7);

  useEffect(() => {
    resetPage();
  }, [search, roleFilter, statusFilter, weekMonday]); // eslint-disable-line react-hooks/exhaustive-deps

  // Số lượng đếm cho từng tab trạng thái đăng ký
  const statusCounts = useMemo(
    () => ({
      all: data?.summary?.totalEmployees ?? 0,
      registered: data?.summary?.registeredCount ?? 0,
      unregistered: data?.summary?.unregisteredCount ?? 0,
    }),
    [data?.summary]
  );

  // Chú giải trạng thái và quy ước viết tắt ca
  const legend = (
    <>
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
      <span className="text-slate-300">|</span>
      <span className="font-medium text-slate-600">S = Sáng, C = Chiều, T = Tối</span>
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
    >
      {/* ===== CỤM BỘ LỌC VÀ TÌM KIẾM (Toolbar chuẩn) ===== */}
      <Toolbar
        tabs={
          <StatusTabs
            tabs={STATUS_TABS}
            value={statusFilter}
            onChange={setStatusFilter}
            counts={statusCounts}
          />
        }
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm nhân viên theo tên, mã NV..."
          />
        }
        filters={
          <select
            aria-label="Lọc theo vai trò"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className={`${inputClass} w-44`}
          >
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        }
        onClear={resetFilters}
        canClear={canClear}
        legend={legend}
      />

      {/* ===== BẢNG DANH SÁCH KHẢ NĂNG LÀM VIỆC ===== */}
      <AvailabilityTable
        days={days}
        shifts={shifts}
        employees={pageEmployees}
        onSelectEmployee={setSelectedEmp}
      />

      {/* ===== PHÂN TRANG ===== */}
      {filteredEmployees.length > 0 && (
        <Pagination
          page={page}
          pageCount={pageCount}
          pageSize={pageSize}
          total={filteredEmployees.length}
          onPage={setPage}
          onPageSize={setPageSize}
          unit="nhân viên"
        />
      )}

      {/* ===== HỘP THOẠI CHI TIẾT NHÂN VIÊN ===== */}
      <EmployeeDetailModal
        employee={selectedEmp}
        onClose={() => setSelectedEmp(null)}
      />
    </PageCard>
  );
}
