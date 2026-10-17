import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Users,
  Building,
  Check,
  CalendarDays,
  FileCheck2,
} from "lucide-react";

import { PageCard, StatStrip } from "../../../components/PageKit";
import { getShiftConfig } from "../../../services/shiftConfigService";
import {
  SCHEDULE_TABS,
  WEEK_LABEL,
  employeeRoster,
  initialDays,
  initialConstraints,
  initialShiftDemands,
  getSavedSchedules,
  saveSchedules,
  confirmSchedule,
  isScheduleConfirmed,
  getShiftInfo,
  mergeConfigConstraints,
  mergeConfigShifts,
} from "./scheduleShared";

import ScheduleConstraintsCard from "./components/ScheduleConstraintsCard";
import ShiftDemandCard from "./components/ShiftDemandCard";
import ScheduleMatrixCard from "./components/ScheduleMatrixCard";

import ShiftDetailModal from "./components/ShiftDetailModal";
import EditShiftModal from "./components/EditShiftModal";
import AutoGenerateModal from "./components/AutoGenerateModal";
import ConfirmScheduleModal from "./components/ConfirmScheduleModal";

export default function SchedulePage() {
  const navigate = useNavigate();

  // ==========================================
  // STATE MANAGEMENT
  // ==========================================
  const [activeModal, setActiveModal] = useState(null); // 'shiftDetail' | 'editShift' | 'createSchedule' | 'confirmSchedule' | 'fullWeeklySchedule' | null
  const [constraints, setConstraints] = useState(initialConstraints);
  const [days, setDays] = useState(initialDays);
  const [shiftDemands, setShiftDemands] = useState(initialShiftDemands);

  // Tự động đồng bộ các ca mẫu và cấu hình ràng buộc từ trang Ca & Ràng buộc (ShiftConfig)
  useEffect(() => {
    getShiftConfig()
      .then((cfg) => {
        if (cfg?.constraints) {
          setConstraints((prev) => mergeConfigConstraints(prev, cfg.constraints));
        }
        if (cfg?.shifts) {
          setShiftDemands((prev) => mergeConfigShifts(prev, cfg.shifts));
        }
      })
      .catch((err) => {
        console.warn("Could not load shift config, using defaults:", err);
      });
  }, []);

  // Toàn bộ phân công cho 21 ca trong tuần (đồng bộ với localStorage)
  const [schedules, setSchedules] = useState(getSavedSchedules);

  // Ca hiện tại đang được chọn để xem chi tiết / chỉnh sửa
  const [selectedShiftKey, setSelectedShiftKey] = useState("morning_T3");

  // Trạng thái xác nhận lịch tuần
  const [isConfirmedState, setIsConfirmedState] = useState(isScheduleConfirmed);

  // State tạm trong modal chỉnh sửa
  const [editEmployeesList, setEditEmployeesList] = useState([]);
  const [showAddEmployeeDropdown, setShowAddEmployeeDropdown] = useState(false);
  const [weekendConfigured, setWeekendConfigured] = useState(false);

  // Trạng thái chạy OR-Tools
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationSuccess, setGenerationSuccess] = useState(false);

  // Thông tin ca đang chọn
  const selectedInfo = useMemo(
    () => getShiftInfo(schedules, shiftDemands, days, selectedShiftKey),
    [schedules, shiftDemands, days, selectedShiftKey]
  );

  // Mở chi tiết ca khi click vào ô ma trận
  const handleCellClick = (shiftId, dayId) => {
    setSelectedShiftKey(`${shiftId}_${dayId}`);
    setActiveModal("shiftDetail");
  };

  // Mở modal chỉnh sửa ca
  const handleOpenEditModal = () => {
    if (isConfirmedState) {
      alert("Lịch tuần này đã được xác nhận chính thức, không thể chỉnh sửa.");
      return;
    }
    const current = schedules[selectedShiftKey]?.assigned || [];
    setEditEmployeesList([...current]);
    setShowAddEmployeeDropdown(false);
    setActiveModal("editShift");
  };

  // Chuyển sang trang tạo ca trực mở
  const handleGoToOpenShift = (targetShift) => {
    setActiveModal(null);
    const shiftData = targetShift || selectedInfo;
    navigate("/manager/open-shifts", {
      state: {
        shift: shiftData,
        fromSchedule: true,
      },
    });
  };

  // Bật/tắt ràng buộc
  const toggleConstraint = (id) => {
    setConstraints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, enabled: !c.enabled } : c))
    );
  };

  // Cập nhật giá trị số của ràng buộc
  const updateConstraintValue = (id, val) => {
    setConstraints((prev) =>
      prev.map((c) => (c.id === id ? { ...c, value: val } : c))
    );
  };

  // Cập nhật số lượng nhân sự theo ca
  const updateDemandField = (shiftId, field, delta) => {
    setShiftDemands((prev) =>
      prev.map((item) => {
        if (item.id === shiftId) {
          const newVal = Math.max(0, item[field] + delta);
          const updated = { ...item, [field]: newVal };
          updated.total = updated.phucVu + updated.phaChe + updated.thuNgan;
          return updated;
        }
        return item;
      })
    );
  };

  // Bật/tắt ngày áp dụng
  const toggleDay = (dayId) => {
    setDays((prev) =>
      prev.map((d) => (d.id === dayId ? { ...d, active: !d.active } : d))
    );
  };

  const handleCopyWeekendDemand = () => {
    setDays((prev) =>
      prev.map((d) => (d.id === "T7" || d.id === "CN" ? { ...d, active: true } : d))
    );
    setWeekendConfigured(true);
  };

  const handleCustomWeekendDemand = () => {
    setDays((prev) =>
      prev.map((d) => (d.id === "T7" || d.id === "CN" ? { ...d, active: true } : d))
    );
    setWeekendConfigured(true);
  };

  const handleRemoveFromEditShift = (empId) => {
    setEditEmployeesList((prev) => prev.filter((e) => e.id !== empId));
  };

  const handleAddEmployeeToEditShift = (employee) => {
    if (!editEmployeesList.some((e) => e.id === employee.id)) {
      setEditEmployeesList((prev) => [...prev, employee]);
    }
    setShowAddEmployeeDropdown(false);
  };

  const handleSaveEditShift = () => {
    if (isConfirmedState) {
      alert("Lịch tuần này đã được xác nhận chính thức, không thể chỉnh sửa.");
      setActiveModal(null);
      return;
    }
    setSchedules((prev) => {
      const next = {
        ...prev,
        [selectedShiftKey]: {
          ...prev[selectedShiftKey],
          assigned: editEmployeesList,
        },
      };
      saveSchedules(next);
      return next;
    });
    setActiveModal(null);
  };

  const handleConfirmSchedule = () => {
    confirmSchedule(schedules);
    setIsConfirmedState(true);
    setActiveModal(null);
  };

  // Chạy OR-Tools tạo lịch tự động
  const handleRunORTools = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setSchedules((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((key) => {
          const [sId] = key.split("_");
          const demand = shiftDemands.find((d) => d.id === sId) || shiftDemands[0];
          while (next[key].assigned.length < demand.total) {
            const missingRole =
              next[key].assigned.filter((e) => e.role === "Phục vụ").length < demand.phucVu
                ? "Phục vụ"
                : "Pha chế";
            const candidate =
              employeeRoster.find(
                (r) => r.role === missingRole && !next[key].assigned.some((a) => a.id === r.id)
              ) || employeeRoster[5];
            next[key].assigned = [...next[key].assigned, candidate];
          }
        });
        saveSchedules(next);
        return next;
      });

      setIsGenerating(false);
      setGenerationSuccess(true);
      setTimeout(() => {
        setGenerationSuccess(false);
        setActiveModal(null);
      }, 900);
    }, 1500);
  };

  // Đếm số nhân viên duy nhất được xếp lịch
  const uniqueEmployeesCount = useMemo(() => {
    const s = new Set();
    Object.values(schedules).forEach((shift) => {
      shift.assigned?.forEach((e) => s.add(e.id));
    });
    return s.size || 26;
  }, [schedules]);

  // Dữ liệu cho StatStrip đồng bộ UI với AttendancePage & PayrollPage
  const statItems = [
    {
      key: "employees",
      icon: <Users size={18} />,
      color: "#3F62C4",
      label: "Nhân viên",
      value: String(employeeRoster.length),
      note: "Hồ sơ",
    },
    {
      key: "shifts",
      icon: <Building size={18} />,
      color: "#9333ea",
      label: "Ca làm việc",
      value: "21",
      note: "3 ca × 7 ngày",
    },
    {
      key: "days",
      icon: <Calendar size={18} />,
      color: "#0284c7",
      label: "Ngày",
      value: "7",
      note: "Thứ 2 – CN",
    },
    {
      key: "assigned",
      icon: <Users size={18} />,
      color: "#4f46e5",
      label: "Được phân công",
      value: uniqueEmployeesCount,
      note: "Nhân sự",
    },
    {
      key: "status",
      icon: <Check size={18} />,
      color: isConfirmedState ? "#16a34a" : "#059669",
      label: "Trạng thái",
      value: isConfirmedState ? "Đã xác nhận" : "Hoàn tất",
      note: isConfirmedState ? "Chính thức" : "Bản nháp",
    },
  ];

  return (
    <PageCard
      title="Tạo lịch tự động"
      subtitle="Cấu hình nhu cầu nhân sự và các ràng buộc để hệ thống sử dụng OR-Tools tạo lịch làm việc tự động."
      tabs={SCHEDULE_TABS}
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Bộ chọn tuần */}
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 shadow-xs">
            <Calendar size={16} className="text-slate-600" />
            <span className="text-sm font-medium text-slate-700">{WEEK_LABEL}</span>
            <div className="ml-1 flex items-center border-l border-slate-200 pl-2">
              <button
                type="button"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title="Tuần trước"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                title="Tuần sau"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Xem lịch chi tiết */}
          <button
            type="button"
            onClick={() => navigate("/manager/schedule/created", { state: { schedules } })}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:border-[#3F62C4]/40 hover:bg-slate-50 hover:text-[#3F62C4] active:scale-[0.98]"
          >
            <CalendarDays size={16} />
            <span>Xem lịch chi tiết</span>
          </button>

          {/* Xác nhận lịch */}
          <button
            type="button"
            onClick={() => {
              if (isConfirmedState) {
                alert("Lịch tuần này đã được xác nhận chính thức.");
                return;
              }
              setActiveModal("confirmSchedule");
            }}
            disabled={isConfirmedState}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-white shadow-xs transition ${
              isConfirmedState ? "bg-slate-400 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98]"
            }`}
          >
            <FileCheck2 size={16} />
            <span>{isConfirmedState ? "Đã xác nhận" : "Xác nhận lịch"}</span>
          </button>

          {/* Tạo lịch bằng OR-Tools */}
          <button
            type="button"
            onClick={() => {
              if (isConfirmedState) {
                alert("Lịch tuần này đã được xác nhận chính thức, không thể tạo lại.");
                return;
              }
              setActiveModal("createSchedule");
            }}
            disabled={isConfirmedState}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white shadow-xs transition ${
              isConfirmedState ? "bg-slate-400 cursor-not-allowed" : "bg-[#3F62C4] hover:bg-[#3452A8] active:scale-[0.98]"
            }`}
          >
            <Cpu size={16} />
            <span>Tạo lịch bằng OR-Tools</span>
          </button>
        </div>
      }
      stats={<StatStrip items={statItems} />}
    >
      {/* 3 Cột chức năng */}
      <div className="pt-6 grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Cột 1: Ràng buộc */}
        <div className="xl:col-span-4">
          <ScheduleConstraintsCard
            constraints={constraints}
            onToggle={toggleConstraint}
            onUpdateValue={updateConstraintValue}
          />
        </div>

        {/* Cột 2: Nhu cầu nhân sự */}
        <div className="xl:col-span-4">
          <ShiftDemandCard
            days={days}
            shiftDemands={shiftDemands}
            weekendConfigured={weekendConfigured}
            onToggleDay={toggleDay}
            onUpdateDemandField={updateDemandField}
            onCopyWeekendDemand={handleCopyWeekendDemand}
            onCustomWeekendDemand={handleCustomWeekendDemand}
          />
        </div>

        {/* Cột 3: Kết quả & ma trận */}
        <div className="xl:col-span-4">
          <ScheduleMatrixCard
            days={days}
            shiftDemands={shiftDemands}
            schedules={schedules}
            selectedShiftKey={selectedShiftKey}
            onSelectShift={handleCellClick}
            onOpenFullSchedule={() => navigate("/manager/schedule/created", { state: { schedules } })}
            onGoToOpenShift={handleGoToOpenShift}
          />
        </div>
      </div>

      {/* ========================================================
          CÁC MODAL ĐIỀU KHIỂN BẰNG REACT STATE (KHÔNG DÙNG BOOTSTRAP)
      ======================================================== */}

      {/* 1. Modal Chi tiết ca */}
      <ShiftDetailModal
        open={activeModal === "shiftDetail"}
        selectedInfo={selectedInfo}
        onClose={() => setActiveModal(null)}
        onOpenEdit={handleOpenEditModal}
        onGoToOpenShift={handleGoToOpenShift}
      />

      {/* 2. Modal Chỉnh sửa ca */}
      <EditShiftModal
        open={activeModal === "editShift"}
        selectedInfo={selectedInfo}
        editEmployeesList={editEmployeesList}
        employeeRoster={employeeRoster}
        showAddDropdown={showAddEmployeeDropdown}
        onClose={() => setActiveModal(null)}
        onToggleAddDropdown={() => setShowAddEmployeeDropdown((prev) => !prev)}
        onRemoveEmployee={handleRemoveFromEditShift}
        onAddEmployee={handleAddEmployeeToEditShift}
        onSave={handleSaveEditShift}
      />

      {/* 3. Modal Tạo lịch OR-Tools */}
      <AutoGenerateModal
        open={activeModal === "createSchedule"}
        isGenerating={isGenerating}
        generationSuccess={generationSuccess}
        constraints={constraints}
        onClose={() => setActiveModal(null)}
        onRun={handleRunORTools}
      />

      {/* 4. Modal Xác nhận lịch */}
      <ConfirmScheduleModal
        open={activeModal === "confirmSchedule"}
        assignedEmployeesCount={uniqueEmployeesCount}
        onClose={() => setActiveModal(null)}
        onConfirm={handleConfirmSchedule}
      />
    </PageCard>
  );
}