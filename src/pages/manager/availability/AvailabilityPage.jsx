// US09 - Trang Quản lý Khả năng làm việc của nhân viên (Chuẩn theo UI_RULES)
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Calendar, Sparkles, CalendarDays } from "lucide-react";
import { PageCard, SearchInput, Toolbar, StatusBadge, inputClass } from "../../../components/PageKit";
import Button from "../../../components/Button";
import { useAvailabilityData } from "./hooks/useAvailabilityData";
import AvailabilityTable from "./components/AvailabilityTable";
import AvailabilitySummary from "./components/AvailabilitySummary";
import EmployeeDetailModal from "./components/EmployeeDetailModal";

const ROLE_OPTIONS = [
  { value: "all", label: "Tất cả vai trò" },
  { value: "Shift_Leader", label: "Quản lý ca" },
  { value: "Barista", label: "Pha chế" },
  { value: "Cashier", label: "Thu ngân" },
  { value: "Waiter", label: "Phục vụ" },
];

export default function AvailabilityPage() {
  const navigate = useNavigate();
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
    selectedEmp,
    setSelectedEmp,
    handlePrevWeek,
    handleNextWeek,
  } = useAvailabilityData();

  return (
    <PageCard
      title="Khả năng làm việc"
      subtitle="Xem tổng hợp lịch rảnh đã đăng ký của nhân viên theo tuần phục vụ xếp lịch tự động."
      actions={
        <div className="flex flex-wrap items-center gap-2">
          {/* Bộ chọn tuần chuẩn */}
          <div className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white shadow-sm">
            <span className="flex items-center gap-2 pl-3 pr-2 text-[13.5px] font-medium text-slate-800">
              <Calendar size={15} className="text-slate-500" />
              <span className="tabular-nums">{weekLabel || weekMonday}</span>
            </span>
            <span className="h-5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={handlePrevWeek}
              className="flex h-full w-8 items-center justify-center text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              title="Tuần trước"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="h-5 w-px bg-slate-200" />
            <button
              type="button"
              onClick={handleNextWeek}
              className="flex h-full w-8 items-center justify-center rounded-r-lg text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              title="Tuần sau"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Nút Xem lịch */}
          <Button
            type="button"
            variant="outline"
            size="md"
            icon={<CalendarDays size={16} />}
            onClick={() => navigate(`/manager/schedule/created?week=${weekMonday}`)}
          >
            Xem lịch
          </Button>

          {/* Nút Tạo lịch tự động */}
          <Button
            type="button"
            size="md"
            icon={<Sparkles size={16} />}
            onClick={() => navigate(`/manager/schedule?week=${weekMonday}`)}
          >
            Tạo lịch tự động
          </Button>
        </div>
      }
    >
      <div>
        {/* THANH CÔNG CỤ CHUẨN (TOOLBAR) */}
        <Toolbar
          left={
            <>
              <div className="w-64">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Tìm nhân viên theo tên..."
                />
              </div>
              <div className="w-44">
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
            </>
          }
          right={
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-600">
              <span className="font-semibold text-slate-500">Ca:</span>
              {shifts.map((s) => (
                <span
                  key={s.id || s.name}
                  className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-700"
                >
                  {s.name} ({s.start} - {s.end})
                </span>
              ))}
              <span className="mx-1 text-slate-300">|</span>
              <StatusBadge tone="success">Rảnh</StatusBadge>
              <StatusBadge tone="danger">Bận</StatusBadge>
              <StatusBadge tone="neutral">Chưa đăng ký</StatusBadge>
            </div>
          }
        />

        {/* BẢNG MA TRẬN KHẢ NĂNG LÀM VIỆC */}
        <AvailabilityTable
          days={days}
          shifts={shifts}
          employees={employees}
          onSelectEmployee={setSelectedEmp}
        />

        {/* DẢI THỐNG KÊ TỔNG QUAN KHẢ NĂNG LÀM VIỆC */}
        <AvailabilitySummary summary={summary} />
      </div>

      {/* MODAL CHI TIẾT NHÂN VIÊN */}
      <EmployeeDetailModal
        employee={selectedEmp}
        onClose={() => setSelectedEmp(null)}
      />
    </PageCard>
  );
}
