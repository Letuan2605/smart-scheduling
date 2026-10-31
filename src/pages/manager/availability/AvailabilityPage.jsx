// =============================================================================
// FILE NÀY LÀM GÌ: Màn hình Quản lý Khả năng làm việc của nhân viên theo tuần
// Tầng: Trang giao diện (Page)
// Liên quan: US09 (Quản lý Khả năng làm việc)
// =============================================================================

import { useState, useEffect, useMemo } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  PageHeader,
  PageCard,
  SearchInput,
  Toolbar,
  Pagination,
  inputClass,
} from "../../../components/PageKit";
import StatusTabs from "../../../components/StatusTabs";
import { usePagination } from "../../../hooks/usePagination";
import { getNow, mondayOf, startOfDay, addDays, toISO } from "../../../utils/dateUtils.js";
import { getWeeklyStaffAvailability, subscribeAvailability } from "../../../services/availabilityService.js";
import { getShiftConfig } from "../../../services/shiftConfigService.js";
import { useLiveData } from "../../../hooks/useLiveData.js";
import {
  ROLE_OPTIONS,
  STATUS_TABS,
  calculateShiftShortages,
} from "./availabilityHelpers.js";
import AvailabilityTable from "./components/AvailabilityTable";
import AvailabilityHeaderActions from "./components/AvailabilityHeaderActions";
import EmployeeDetailModal from "./components/EmployeeDetailModal";
import NoticeBar from "../../../shared/NoticeBar";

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
  const [refreshKey, setRefreshKey] = useState(0);

  // Lắng nghe thay đổi dữ liệu từ Sổ cái SSOT (db.js) và sự kiện đồng bộ đa tab
  useEffect(() => {
    const unsub = subscribeAvailability(() => {
      setRefreshKey((k) => k + 1);
    });
    return unsub;
  }, []);

  useLiveData(() => {
    setRefreshKey((k) => k + 1);
  });

  // Đọc trực tiếp dữ liệu theo tuần đang chọn từ Service SSOT
  const data = useMemo(() => {
    void refreshKey;
    return getWeeklyStaffAvailability(weekMonday);
  }, [weekMonday, refreshKey]);
  const weekLabel = data?.weekLabel || "";
  const days = useMemo(() => data?.days || [], [data]);
  const shifts = useMemo(() => data?.shifts || [], [data]);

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
  } = usePagination(filteredEmployees, 8);

  useEffect(() => {
    resetPage();
  }, [search, roleFilter, statusFilter, weekMonday]); // eslint-disable-line react-hooks/exhaustive-deps

  // Số lượng đếm cho từng tab trạng thái đăng ký (SSOT)
  const statusCounts = useMemo(
    () => ({
      all: data?.summary?.totalEmployees ?? 0,
      registered: data?.summary?.registeredCount ?? 0,
      unregistered: data?.summary?.unregisteredCount ?? 0,
    }),
    [data?.summary]
  );

  // Danh sách nhân viên chưa gửi lịch
  const unregisteredEmployees = useMemo(() => {
    return (data?.employees || []).filter((e) => !e.registered);
  }, [data?.employees]);

  // Cấu hình ca mẫu & kiểm tra thiếu người
  const shiftConfig = useMemo(() => {
    try {
      return getShiftConfig();
    } catch {
      return null;
    }
  }, []);

  const shortages = useMemo(() => {
    return calculateShiftShortages(data?.employees, days, shifts, shiftConfig?.templates || []);
  }, [data?.employees, days, shifts, shiftConfig]);

  // Thông báo 1: Nhân viên chưa gửi lịch tuần này (tối đa 3 tên, dư thì +M người)
  const unregisteredNotice = useMemo(() => {
    const count = unregisteredEmployees.length;
    if (count === 0) return null;
    const names = unregisteredEmployees.map((e) => e.name || e.employeeName).filter(Boolean);
    const namesText =
      count <= 3
        ? names.join(", ")
        : `${names.slice(0, 3).join(", ")} +${count - 3} người`;
    return `Còn ${count} nhân viên chưa gửi lịch tuần này: ${namesText}`;
  }, [unregisteredEmployees]);

  // Thông báo 2: Ca thiếu người rảnh so với nhu cầu đã cấu hình (tối đa 2 ca, dư thì +M ca)
  const shortageNotice = useMemo(() => {
    const shortageList = shortages.filter((s) => s.level === "shortage");
    const count = shortageList.length;
    if (count === 0) return null;
    const items = shortageList.map(
      (s) => `${s.dayName} · Ca ${s.shiftName}: ${s.availCount} rảnh / cần ${s.required}`
    );
    const text =
      count <= 2
        ? items.join("; ")
        : `${items.slice(0, 2).join("; ")} +${count - 2} ca`;
    return text;
  }, [shortages]);

  // Chú giải ca làm việc đọc động từ shifts (không hard-code)
  const shiftTimeSummary = useMemo(() => {
    return shifts
      .map((s) => {
        const code = s.name.charAt(0);
        const t =
          s.start && s.end
            ? `${s.start}–${s.end}`
            : s.startTime && s.endTime
            ? `${s.startTime}–${s.endTime}`
            : "";
        return t ? `${code} = ${s.name} (${t})` : `${code} = ${s.name}`;
      })
      .join(" · ");
  }, [shifts]);

  return (
    <div className="space-y-4 min-w-0">
      {/* 1. PAGE HEADER ĐỘC LẬP (Nút "Xem lịch" và "Tạo lịch tự động") */}
      <PageHeader
        breadcrumb={["Lịch làm việc", "Khả năng làm việc"]}
        icon="calendarClock"
        title="Khả năng làm việc"
        description="Xem tổng hợp lịch rảnh đã đăng ký của nhân viên theo tuần phục vụ xếp lịch tự động."
        actions={<AvailabilityHeaderActions weekMonday={weekMonday} />}
      />

      {/* 2. CÁC THANH THÔNG BÁO GỌN KIỂU "CA TIẾP THEO" CỦA STAFF (Tối đa 2 thanh, chỉ hiện khi có dữ liệu) */}
      {unregisteredNotice && (
        <NoticeBar
          label="Thông báo"
          message={unregisteredNotice}
          badge="Chờ nộp"
          badgeTone="warning"
        />
      )}
      {shortageNotice && (
        <NoticeBar
          label="Thông báo"
          message={shortageNotice}
          badge="Thiếu người"
          badgeTone="danger"
        />
      )}

      {/* 3. MỘT PAGECARD TRẮNG DUY NHẤT CHỨA TOÀN BỘ NỘI DUNG */}
      <PageCard className="min-w-0">
        {/* HÀNG 1: StatusTabs gạch chân sát đỉnh card */}
        <StatusTabs
          tabs={STATUS_TABS}
          value={statusFilter}
          onChange={setStatusFilter}
          counts={statusCounts}
        />

        {/* HÀNG 2: Toolbar chuẩn (cách hàng tab 16px mt-4, các ô cao 40px) */}
        <Toolbar
          className="mt-4"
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
          clearText="Xóa lọc"
          actions={
            <div className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white shadow-2xs shrink-0">
              <button
                type="button"
                onClick={handlePrevWeek}
                className="flex h-full w-8 items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 rounded-l-xl cursor-pointer transition-colors"
                title="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="h-5 w-px bg-slate-200" />
              <span className="flex items-center gap-1.5 px-3 text-[13px] font-medium text-slate-800 tabular-nums">
                <Calendar size={14} className="text-slate-500" />
                <span>{weekLabel || weekMonday}</span>
              </span>
              <span className="h-5 w-px bg-slate-200" />
              <button
                type="button"
                onClick={handleNextWeek}
                className="flex h-full w-8 items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800 rounded-r-xl cursor-pointer transition-colors"
                title="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          }
        />

        {/* CHÚ GIẢI TRẠNG THÁI & GIỜ CA TRÊN BẢNG */}
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-slate-600 px-1 py-1">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-emerald-200 bg-emerald-50 text-[11px] font-bold text-emerald-700">
                ✓
              </span>
              Rảnh
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-rose-200 bg-rose-50 text-[11px] font-bold text-rose-600">
                ✕
              </span>
              Bận
            </span>
            <span className="inline-flex items-center gap-1.5 text-slate-500">
              <span className="inline-flex h-5 px-1.5 items-center justify-center rounded-md border border-dashed border-slate-200 bg-slate-100 text-[10.5px] font-medium text-slate-500">
                Chưa gửi
              </span>
              Chưa gửi lịch tuần này
            </span>
          </div>

          {shiftTimeSummary && (
            <div className="text-[12px] text-slate-500 font-normal">
              {shiftTimeSummary}
            </div>
          )}
        </div>

        {/* BẢNG MA TRẬN KHẢ NĂNG LÀM VIỆC (BIỂU TƯỢNG ✓ / ✕, CHƯA GỬI BĂNG NGANG) */}
        <AvailabilityTable
          days={days}
          shifts={shifts}
          employees={pageEmployees}
          onSelectEmployee={setSelectedEmp}
        />

        {/* PHÂN TRANG */}
        {filteredEmployees.length > 0 && (
          <div className="pt-2">
            <Pagination
              page={page}
              pageCount={pageCount}
              pageSize={pageSize}
              total={filteredEmployees.length}
              onPage={setPage}
              onPageSize={setPageSize}
              unit="nhân viên"
            />
          </div>
        )}


      </PageCard>

      {/* HỘP THOẠI CHI TIẾT NHÂN VIÊN */}
      <EmployeeDetailModal
        employee={selectedEmp}
        onClose={() => setSelectedEmp(null)}
      />
    </div>
  );
}
