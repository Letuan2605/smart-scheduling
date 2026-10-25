/**
 * Tầng: Trang quản lý (Manager / Availability)
 * Chức năng: Xem tổng hợp khả năng làm việc của nhân viên theo tuần (US09)
 * Tuân thủ: PageCard kiểu cũ (VIỆC 1), chỉ xem không sửa, nguồn dữ liệu db.js
 */
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, Calendar, Sparkles, CalendarDays } from "lucide-react";
import { PageCard, SearchInput } from "../../../components/PageKit";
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
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Bộ chọn tuần */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 shadow-2xs">
            <Calendar size={15} className="text-slate-600" />
            <span className="text-sm font-semibold tabular-nums text-slate-800">
              {weekLabel || weekMonday}
            </span>
            <div className="ml-1 flex items-center border-l border-slate-200 pl-1.5">
              <button
                type="button"
                onClick={handlePrevWeek}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                title="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={handleNextWeek}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                title="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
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
        {/* THANH CÔNG CỤ: TÌM KIẾM, LỌC VAI TRÒ & CHÚ THÍCH CA */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-64">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Tìm nhân viên theo tên..."
              />
            </div>
            <select
              aria-label="Lọc theo vai trò"
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[13.5px] font-medium text-slate-700 outline-none hover:bg-slate-50"
            >
              {ROLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* CHÚ THÍCH CA (ĐỘNG TỪ US10) VÀ TRẠNG THÁI */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="font-semibold text-slate-500">Ca:</span>
            {shifts.map((s) => (
              <span
                key={s.id || s.name}
                className="rounded bg-slate-100 px-2 py-1 font-medium text-slate-700"
              >
                {s.name} ({s.start} - {s.end})
              </span>
            ))}
            <span className="mx-1 text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 font-semibold text-emerald-700 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500" /> Rảnh
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-1 font-semibold text-rose-700 border border-rose-200">
              <span className="h-2 w-2 rounded-full bg-rose-500" /> Bận
            </span>
            <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-1 font-medium text-slate-500 border border-slate-200">
              <span className="h-2 w-2 rounded-full bg-slate-400" /> Chưa đăng ký
            </span>
          </div>
        </div>

        {/* BẢNG MA TRẬN KHẢ NĂNG LÀM VIỆC */}
        <AvailabilityTable
          days={days}
          shifts={shifts}
          employees={employees}
          onSelectEmployee={setSelectedEmp}
        />

        {/* KHUNG TỔNG QUAN KHẢ NĂNG LÀM VIỆC */}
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
