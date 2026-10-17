import { useState, useMemo, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import * as XLSX from "xlsx";
import { Cpu, Clock, CheckCircle2, AlertTriangle, Users, Building } from "lucide-react";
import {
  PageCard,
  StatStrip,
  PeriodControl,
  SearchInput,
  ExportButton,
  Alert,
  Pagination,
  SCHEDULE_TABS,
} from "../../../components/PageKit";
import Button from "../../../components/Button";
import { inputClass } from "../../../components/FilterBar";
import {
  employeeRoster,
  initialDays,
  initialShiftDemands,
  DAILY_SHIFT_REQUIREMENTS,
  getSavedSchedules,
  saveSchedules,
  isScheduleConfirmed,
  WEEK_LABEL,
} from "./scheduleShared";
import CreatedScheduleGridView from "./components/CreatedScheduleGridView";
import CreatedScheduleListView from "./components/CreatedScheduleListView";
import ShiftAssignmentModal from "./components/ShiftAssignmentModal";

const PERIOD_OPTIONS = [
  { value: "week", label: "Tuần này" },
  { value: "prev", label: "Tuần trước" },
  { value: "next", label: "Tuần sau" },
];

export default function CreatedSchedulePage() {
  const navigate = useNavigate();
  const location = useLocation();

  // Load schedules from localStorage / route state
  const [schedules, setSchedules] = useState(() => {
    if (location.state?.schedules) {
      saveSchedules(location.state.schedules);
      return location.state.schedules;
    }
    return getSavedSchedules();
  });

  const [days] = useState(initialDays);
  const [shiftDemands] = useState(initialShiftDemands);

  // Filters & UI state
  const [period, setPeriod] = useState("week");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [shiftFilter, setShiftFilter] = useState("all");
  const [view, setView] = useState("grid"); // "grid" = Bảng lịch tuần, "list" = Danh sách
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);
  const [notice, setNotice] = useState("");
  const [activeModalShiftKey, setActiveModalShiftKey] = useState(null);

  const showToast = (msg) => setNotice(msg);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  // Đổi bộ lọc / kích thước trang -> về trang 1
  const [prevFilterKey, setPrevFilterKey] = useState("");
  const currentFilterKey = `${period}|${roleFilter}|${shiftFilter}|${search}|${pageSize}|${view}`;
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setPage(1);
  }

  const canClear = search !== "" || roleFilter !== "all" || shiftFilter !== "all" || period !== "week";
  const resetFilters = () => {
    setSearch("");
    setRoleFilter("all");
    setShiftFilter("all");
    setPeriod("week");
  };

  // Open shift detail modal
  const handleOpenShiftModal = (shiftKey) => setActiveModalShiftKey(shiftKey);
  const handleCloseModal = () => setActiveModalShiftKey(null);

  // Save changes from modal
  const handleSaveModal = (shiftKey, updatedList) => {
    if (isScheduleConfirmed()) {
      showToast("Lịch tuần này đã được xác nhận chính thức, không thể sửa đổi.");
      handleCloseModal();
      return;
    }
    const updated = {
      ...schedules,
      [shiftKey]: {
        ...schedules[shiftKey],
        assigned: updatedList,
      },
    };
    setSchedules(updated);
    saveSchedules(updated);
    handleCloseModal();
    showToast("Đã cập nhật phân công ca thành công!");
  };

  // Navigate to Open Shift for deficient shift
  const handleGoToOpenShift = (shiftInfo) => {
    handleCloseModal();
    navigate("/manager/open-shifts", {
      state: {
        shift: shiftInfo,
        fromSchedule: true,
      },
    });
  };

  // Calculate statistics across schedules
  const uniqueEmployees = new Set();
  let totalRequiredPositions = 0;
  let totalAssignedPositions = 0;
  let totalAssignedHours = 0;
  let deficientShiftsCount = 0;

  days.forEach((day) => {
    shiftDemands.forEach((demand) => {
      const key = `${demand.id}_${day.id}`;
      const shiftData = schedules[key] || { assigned: [] };
      const count = shiftData.assigned.length;
      const dailyReq = DAILY_SHIFT_REQUIREMENTS[day.id]?.[demand.id] || demand;
      totalRequiredPositions += dailyReq.total;
      totalAssignedPositions += count;
      const hours = demand.id === "morning" ? 6 : 5;
      totalAssignedHours += count * hours;
      shiftData.assigned.forEach((e) => uniqueEmployees.add(e.id));
      if (count < dailyReq.total) {
        deficientShiftsCount++;
      }
    });
  });

  const fillRate = Math.round((totalAssignedPositions / (totalRequiredPositions || 1)) * 100);

  // Flatten all assignments for List view
  const allAssignments = useMemo(() => {
    const list = [];
    days.forEach((day) => {
      shiftDemands.forEach((demand) => {
        const key = `${demand.id}_${day.id}`;
        const shiftData = schedules[key] || { assigned: [] };
        const emps = shiftData.assigned || [];
        const hours = demand.id === "morning" ? 6 : 5;

        emps.forEach((emp) => {
          list.push({
            id: `${emp.id}_${day.id}_${demand.id}`,
            shiftKey: key,
            employeeId: emp.id,
            employeeName: emp.name,
            employeeAvatar: emp.avatar,
            role: emp.role,
            dayId: day.id,
            dayLabel: day.label,
            dayName: day.fullDate.split(",")[0],
            date: `${day.date}/2026`,
            fullDate: day.fullDate,
            shiftId: demand.id,
            shiftName: demand.shortName,
            shiftFullName: demand.name,
            scheduled: demand.time,
            hours,
            status: "Đã phân công",
          });
        });
      });
    });
    return list;
  }, [days, shiftDemands, schedules]);

  // Filtered assignments for List view
  const keyword = search.trim().toLowerCase();
  const filteredAssignments = useMemo(() => {
    return allAssignments.filter((r) => {
      if (keyword && !`${r.employeeName} ${r.employeeId}`.toLowerCase().includes(keyword)) return false;
      if (roleFilter !== "all" && r.role !== roleFilter) return false;
      if (shiftFilter !== "all" && r.shiftId !== shiftFilter) return false;
      return true;
    });
  }, [allAssignments, keyword, roleFilter, shiftFilter]);

  // Filtered employees for Grid view
  const filteredEmployees = useMemo(() => {
    return employeeRoster.filter((emp) => {
      if (keyword && !`${emp.name} ${emp.id}`.toLowerCase().includes(keyword)) return false;
      if (roleFilter !== "all" && emp.role !== roleFilter) return false;
      if (shiftFilter !== "all") {
        const hasShift = days.some((d) => schedules[`${shiftFilter}_${d.id}`]?.assigned?.some((e) => e.id === emp.id));
        if (!hasShift) return false;
      }
      return true;
    });
  }, [keyword, roleFilter, shiftFilter, days, schedules]);

  // Pagination calculation
  const totalItems = view === "list" ? filteredAssignments.length : filteredEmployees.length;
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, pageCount);

  const pageListRows = useMemo(() => {
    return filteredAssignments.slice((safePage - 1) * pageSize, safePage * pageSize);
  }, [filteredAssignments, safePage, pageSize]);

  const pageGridEmployees = useMemo(() => {
    return filteredEmployees.slice((safePage - 1) * pageSize, safePage * pageSize);
  }, [filteredEmployees, safePage, pageSize]);

  // Export excel
  const handleExportExcel = () => {
    try {
      const meta = [
        ["Smart Scheduling - Lịch làm việc tuần chi tiết"],
        [`Kỳ lịch: ${WEEK_LABEL}`],
        [`Bộ lọc: Nhân viên - ${search.trim() || "Tất cả"}; Vai trò - ${roleFilter === "all" ? "Tất cả" : roleFilter}`],
        [`Ngày xuất: ${new Date().toLocaleDateString("vi-VN")}`],
        [],
      ];
      const header = ["Nhân viên", "Mã NV", "Vai trò", "Ngày", "Thứ", "Ca", "Khung giờ", "Số giờ", "Trạng thái"];
      const body = filteredAssignments.map((r) => [
        r.employeeName,
        r.employeeId,
        r.role,
        r.date,
        r.dayName,
        r.shiftName,
        r.scheduled,
        r.hours,
        r.status,
      ]);
      const ws = XLSX.utils.aoa_to_sheet([...meta, header, ...body]);
      ws["!cols"] = [24, 10, 14, 14, 12, 10, 16, 10, 16].map((wch) => ({ wch }));
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Lich lam viec");
      XLSX.writeFile(wb, `lich-lam-viec_${WEEK_LABEL.replace(/[^a-zA-Z0-9]/g, "_")}.xlsx`);
      showToast("Xuất Excel lịch làm việc thành công!");
    } catch {
      showToast("Có lỗi khi tạo tệp Excel. Vui lòng thử lại.");
    }
  };

  // Get current modal shift details
  const getModalShiftData = () => {
    if (!activeModalShiftKey) return null;
    const [shiftId, dayId] = activeModalShiftKey.split("_");
    const baseDemand = shiftDemands.find((d) => d.id === shiftId) || shiftDemands[0];
    const dailyReq = DAILY_SHIFT_REQUIREMENTS[dayId]?.[shiftId] || baseDemand;
    const demand = { ...baseDemand, ...dailyReq };
    const day = days.find((d) => d.id === dayId) || days[0];
    const assigned = schedules[activeModalShiftKey]?.assigned || [];

    const pvAssigned = assigned.filter((e) => e.role === "Phục vụ").length;
    const pcAssigned = assigned.filter((e) => e.role === "Pha chế").length;
    const tnAssigned = assigned.filter((e) => e.role === "Thu ngân").length;
    const missing = Math.max(0, demand.total - assigned.length);

    return {
      key: activeModalShiftKey,
      shiftId,
      dayId,
      demand,
      day,
      assigned,
      pvAssigned,
      pcAssigned,
      tnAssigned,
      missing,
    };
  };

  const modalData = getModalShiftData();

  // 5 StatStrip items matching AttendancePage exactly
  const statItems = [
    {
      key: "shifts",
      icon: <Building size={18} />,
      color: "#3F62C4",
      label: "Tổng số ca tuần",
      value: "21",
      note: "3 ca × 7 ngày",
    },
    {
      key: "employees",
      icon: <Users size={18} />,
      color: "#9333ea",
      label: "Nhân sự tham gia",
      value: `${uniqueEmployees.size} / ${employeeRoster.length}`,
      note: "Nhân viên",
    },
    {
      key: "hours",
      icon: <Clock size={18} />,
      color: "#0284c7",
      label: "Tổng giờ phân công",
      value: `${totalAssignedHours}g`,
      note: "Toàn tuần",
    },
    {
      key: "fillRate",
      icon: <CheckCircle2 size={18} />,
      color: "#16a34a",
      label: "Tỷ lệ lấp đầy ca",
      value: `${fillRate}%`,
      note: `${totalAssignedPositions}/${totalRequiredPositions} vị trí`,
    },
    {
      key: "deficient",
      icon: <AlertTriangle size={18} />,
      color: deficientShiftsCount > 0 ? "#e11d48" : "#059669",
      label: "Ca cần bổ sung",
      value: deficientShiftsCount,
      note: deficientShiftsCount > 0 ? "Cần phân công thêm" : "Đã đủ định biên",
    },
  ];

  return (
    <>
      <PageCard
        title="Lịch đã tạo"
        subtitle="Xem và quản lý chi tiết toàn bộ lịch phân công ca làm việc theo tuần đã được hệ thống tạo hoặc chỉnh sửa."
        tabs={SCHEDULE_TABS}
        actions={
          <div className="flex flex-wrap items-center gap-2.5">
            <PeriodControl label="Khoảng ngày" options={PERIOD_OPTIONS} value={period} onChange={setPeriod}>
              <span className="whitespace-nowrap tabular-nums">{WEEK_LABEL}</span>
            </PeriodControl>
            <Button onClick={() => navigate("/manager/schedule")}>
              <Cpu size={16} />
              <span>Xếp lịch tự động</span>
            </Button>
          </div>
        }
        stats={<StatStrip items={statItems} />}
      >
        {notice && <Alert tone="success" className="mt-4">{notice}</Alert>}

        {/* THANH CÔNG CỤ */}
        <div className="flex flex-wrap items-center justify-between gap-3 py-4">
          <SearchInput value={search} onChange={setSearch} placeholder="Tìm theo tên hoặc mã NV..." />

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-40">
              <select
                aria-label="Vai trò"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className={inputClass}
              >
                <option value="all">Tất cả vai trò</option>
                <option value="Phục vụ">Phục vụ</option>
                <option value="Pha chế">Pha chế</option>
                <option value="Thu ngân">Thu ngân</option>
              </select>
            </div>

            <div className="w-44">
              <select
                aria-label="Ca làm việc"
                value={shiftFilter}
                onChange={(e) => setShiftFilter(e.target.value)}
                className={inputClass}
              >
                <option value="all">Tất cả các ca</option>
                <option value="morning">Ca sáng (06:00 - 12:00)</option>
                <option value="afternoon">Ca chiều (12:00 - 17:00)</option>
                <option value="evening">Ca tối (17:00 - 22:00)</option>
              </select>
            </div>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
              {[
                ["grid", "Bảng lịch tuần"],
                ["list", "Danh sách"],
              ].map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={view === v}
                  onClick={() => setView(v)}
                  className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
                    view === v ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <Button type="button" variant="ghost" size="lg" onClick={resetFilters} disabled={!canClear}>
              Xóa bộ lọc
            </Button>
            <ExportButton onClick={handleExportExcel} disabled={filteredAssignments.length === 0} />
          </div>
        </div>

        {/* CẢNH BÁO CA THIẾU NHÂN SỰ */}
        {deficientShiftsCount > 0 && (
          <Alert
            tone="error"
            dot="#e11d48"
            action={
              <button
                type="button"
                onClick={() => {
                  const defKey = Object.keys(schedules).find((k) => {
                    const [sId, dId] = k.split("_");
                    const base = shiftDemands.find((d) => d.id === sId) || shiftDemands[0];
                    const req = DAILY_SHIFT_REQUIREMENTS?.[dId]?.[sId] || base;
                    return (schedules[k]?.assigned?.length || 0) < req.total;
                  });
                  if (defKey) handleOpenShiftModal(defKey);
                }}
                className="font-semibold text-rose-800 underline underline-offset-2 hover:text-rose-950"
              >
                Xem ca thiếu người
              </button>
            }
          >
            Có {deficientShiftsCount} ca chưa đủ định biên nhân sự theo quy định. Mở chi tiết ca để phân công thêm hoặc tạo ca mở.
          </Alert>
        )}

        <p className="mb-2 text-[13px] text-slate-500">
          <span className="font-medium text-slate-800">{WEEK_LABEL}</span>
          <span className="ml-2 hidden lg:inline">
            • {view === "grid" ? "Bấm vào ô để điều chỉnh phân công ca • " : "Bấm vào dòng để xem chi tiết ca • "}Lịch làm việc chính thức đã được kích hoạt
          </span>
        </p>

        {/* NỘI DUNG CHÍNH: BẢNG LỊCH TUẦN HOẶC DANH SÁCH */}
        <div>
          {view === "list" ? (
            <CreatedScheduleListView
              filteredAssignments={filteredAssignments}
              pageListRows={pageListRows}
              onOpenShiftModal={handleOpenShiftModal}
            />
          ) : (
            <CreatedScheduleGridView
              days={days}
              pageGridEmployees={pageGridEmployees}
              schedules={schedules}
              onOpenShiftModal={handleOpenShiftModal}
            />
          )}
        </div>

        {/* PHÂN TRANG */}
        {totalItems > 0 && (
          <Pagination
            page={safePage}
            pageSize={pageSize}
            total={totalItems}
            unit={view === "list" ? "lượt phân công" : "nhân viên"}
            onPage={setPage}
            onPageSize={(size) => {
              setPageSize(size);
              setPage(1);
            }}
            sizes={[7, 10, 20]}
          />
        )}

        {/* MODAL CHI TIẾT CA & ĐIỀU CHỈNH PHÂN CÔNG */}
        <ShiftAssignmentModal
          key={activeModalShiftKey || "none"}
          modalData={modalData}
          employeeRoster={employeeRoster}
          isConfirmed={isScheduleConfirmed()}
          onClose={handleCloseModal}
          onSave={handleSaveModal}
          onGoToOpenShift={handleGoToOpenShift}
        />
      </PageCard>
    </>
  );
}
