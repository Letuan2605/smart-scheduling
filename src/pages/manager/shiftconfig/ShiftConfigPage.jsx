import { useEffect, useState, useRef } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import Button from "../../../components/Button";
import { RowActions } from "../../../components/TableKit";
import { PageCard, Pagination, SearchInput, Alert } from "../../../components/PageKit";
import { inputClass } from "../../../components/FilterBar";
import { getShiftConfig, saveShiftConfig } from "../../../services/shiftConfigService";
import ConstraintsTab from "./Constraintstab";
import GeneralSettingsTab from "./GeneralSettingsTab";
import { ShiftFormModal, DeleteShiftModal } from "./Shiftmodals";
import {
  SHIFT_STATUS,
  initialShifts,
  initialConstraints,
  initialGeneralSettings,
  fmtDuration,
  getShiftDurationMin,
  isOvernightShift,
  generateShiftCode,
  toPayload,
  fromPayload,
} from "./Shiftconfigdata";
import { getSavedSchedules } from "../schedule/scheduleShared";

// Ca & ràng buộc: ca làm việc mẫu, quy tắc xếp lịch và cấu hình chung hệ thống.
// Bố cục đồng bộ với trang Quản lý nhân viên. Thêm/sửa/xóa ca nằm ở Shiftmodals.jsx, ràng buộc ở Constraintstab.jsx, cấu hình chung ở GeneralSettingsTab.jsx.

const th = "px-4 py-3 text-left text-[13px] font-semibold text-slate-600";

// Huy hiệu: nền màu nhạt + chấm màu (giống trang Quản lý nhân viên)
function Pill({ hex, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-medium text-slate-800" style={{ backgroundColor: `${hex}1f` }}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: hex }} />
      {children}
    </span>
  );
}

function Toast({ message }) {
  return (
    <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-[14px] font-medium text-white shadow-lg">
      <CheckCircle2 size={16} className="text-emerald-400" />
      {message}
    </div>
  );
}

export default function ShiftConfigPage() {
  const [tab, setTab] = useState("shifts");
  const [shifts, setShifts] = useState(initialShifts);
  const [constraints, setConstraints] = useState(initialConstraints); // cấu hình đã lưu
  const [generalSettings, setGeneralSettings] = useState(initialGeneralSettings);
  const [loading, setLoading] = useState(true);
  const [offline, setOffline] = useState(false); // không tải được từ máy chủ -> đang dùng mặc định
  const [filters, setFilters] = useState({ q: "", status: "all" });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(7);
  const [editing, setEditing] = useState(null); // null = đóng | "new" | ca đang sửa
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState("");
  const toastTimerRef = useRef(null);

  const notify = (message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(message);
    toastTimerRef.current = setTimeout(() => setToast(""), 3500);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    getShiftConfig()
      .then((data) => {
        const cfg = fromPayload(data);
        setShifts(cfg.shifts);
        setConstraints(cfg.constraints);
        if (cfg.generalSettings) setGeneralSettings(cfg.generalSettings);
      })
      .catch(() => setOffline(true))
      .finally(() => setLoading(false));
  }, []);

  // Lưu toàn bộ cấu hình lên máy chủ; chỉ cập nhật giao diện khi máy chủ đã nhận.
  const persist = async (nextShifts, nextConstraints, nextGeneralSettings, okMessage) => {
    try {
      await saveShiftConfig(toPayload(nextShifts, nextConstraints, nextGeneralSettings));
      setShifts(nextShifts);
      setConstraints(nextConstraints);
      setGeneralSettings(nextGeneralSettings);
      notify(okMessage);
      return true;
    } catch (err) {
      notify(err.response?.data?.message || "Không lưu được, vui lòng thử lại.");
      return false;
    }
  };

  const activeCount = shifts.filter((s) => s.status === "active").length;
  const q = filters.q.trim().toLowerCase();
  const rows = shifts.filter((s) => (!q || s.name.toLowerCase().includes(q)) && (filters.status === "all" || s.status === filters.status));
  const canClear = filters.q !== "" || filters.status !== "all";
  const safePage = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  // Kiểm tra ca đã được sử dụng trong lịch làm việc hay chưa
  const isShiftUsedInSchedule = (shift) => {
    if (!shift) return false;
    try {
      const schedules = getSavedSchedules();
      const codes = [shift.code, `shift_${shift.id}`, shift.name?.toLowerCase()].filter(Boolean);
      return Object.values(schedules).some((slot) => {
        const sId = String(slot.shiftId || "").toLowerCase();
        return codes.some((c) => String(c).toLowerCase() === sId) && Array.isArray(slot.assigned) && slot.assigned.length > 0;
      });
    } catch {
      return false;
    }
  };

  // Ca mới có mã riêng không bị tái sử dụng; mã của ca cũ giữ nguyên khi sửa.
  const saveShift = async (data) => {
    const id = data.id ?? Date.now();
    const code = data.code || generateShiftCode();
    const next = data.id
      ? shifts.map((s) => (s.id === data.id ? { ...data, multiplier: Number(data.multiplier) || 1.0 } : s))
      : [...shifts, { ...data, id, code, multiplier: Number(data.multiplier) || 1.0 }];
    if (await persist(next, constraints, generalSettings, data.id ? `Đã cập nhật ca “${data.name}”.` : `Đã thêm ca “${data.name}”.`)) {
      setEditing(null);
    }
  };

  const pauseShift = async (shift) => {
    const next = shifts.map((s) => (s.id === shift.id ? { ...s, status: "paused" } : s));
    if (await persist(next, constraints, generalSettings, `Đã chuyển ca “${shift.name}” sang tạm dừng.`)) {
      setDeleting(null);
    }
  };

  const deleteShift = async (shift) => {
    const next = shifts.filter((s) => s.id !== shift.id);
    if (await persist(next, constraints, generalSettings, `Đã xóa ca “${shift.name}”.`)) {
      setDeleting(null);
    }
  };

  const saveConstraints = (draft) => persist(shifts, draft, generalSettings, "Đã lưu cấu hình ràng buộc.");
  const saveGeneral = (draft) => persist(shifts, constraints, draft, "Đã lưu cấu hình chung.");

  const tabs = [
    ["shifts", "Danh mục ca", shifts.length],
    ["constraints", "Ràng buộc", `${constraints.filter((c) => c.enabled).length}/${constraints.length}`],
    ["general", "Cấu hình chung", "3 mục"],
  ];

  return (
    <>
      <PageCard
        title="Ca & ràng buộc"
        subtitle="Ca làm việc mẫu, quy tắc xếp lịch tự động và cấu hình chung hệ thống."
        actions={
          tab === "shifts" && (
            <Button type="button" size="lg" icon={<Plus size={16} />} onClick={() => setEditing("new")}>
              Thêm ca mẫu
            </Button>
          )
        }
      >
        {offline && (
          <Alert tone="error" className="mb-4">
            Không kết nối được máy chủ, đang hiển thị cấu hình mặc định. Thay đổi sẽ chưa lưu được.
          </Alert>
        )}

        {/* TAB + BỘ LỌC */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
            {tabs.map(([id, label, count]) => (
              <button
                key={id}
                type="button"
                aria-pressed={tab === id}
                onClick={() => setTab(id)}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${
                  tab === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <span>{label}</span>
                <span className="text-[12px] tabular-nums text-slate-400">{count}</span>
              </button>
            ))}
          </div>

          {tab === "shifts" && (
            <div className="flex flex-wrap items-center gap-2">
              <SearchInput
                value={filters.q}
                onChange={(val) => {
                  setFilters((f) => ({ ...f, q: val }));
                  setPage(1);
                }}
                placeholder="Tìm tên ca..."
              />
              <div className="w-44">
                <select
                  aria-label="Trạng thái"
                  value={filters.status}
                  onChange={(e) => {
                    setFilters((f) => ({ ...f, status: e.target.value }));
                    setPage(1);
                  }}
                  className={inputClass}
                >
                  <option value="all">Tất cả trạng thái</option>
                  {Object.entries(SHIFT_STATUS).map(([key, { label }]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
              {canClear && (
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={() => {
                    setFilters({ q: "", status: "all" });
                    setPage(1);
                  }}
                >
                  Xóa bộ lọc
                </Button>
              )}
            </div>
          )}
        </div>

        {loading ? (
          <p className="py-16 text-center text-[15px] text-slate-500">Đang tải cấu hình...</p>
        ) : tab === "shifts" ? (
          <>
            {rows.length === 0 ? (
              <p className="py-10 text-center text-[15px] text-slate-500">
                {shifts.length === 0 ? "Chưa có ca mẫu nào. Bấm “Thêm ca mẫu” để tạo." : "Không có ca mẫu phù hợp với bộ lọc hiện tại."}
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-[14px]">
                  <thead>
                    <tr className="bg-slate-50">
                      <th className={`${th} rounded-l-lg`}>Tên ca</th>
                      <th className={th}>Giờ làm</th>
                      <th className={th}>Thời lượng</th>
                      <th className={th}>Hệ số lương</th>
                      <th className={th}>Trạng thái</th>
                      <th className={`${th} rounded-r-lg`} />
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.map((s) => {
                      const duration = getShiftDurationMin(s.startTime, s.endTime);
                      const isOvernight = isOvernightShift(s.startTime, s.endTime);
                      return (
                        <tr
                          key={s.id}
                          onClick={() => setEditing(s)}
                          className="cursor-pointer border-b border-slate-100 text-slate-900 transition-colors last:border-0 hover:bg-slate-50"
                        >
                          <td className="px-4 py-3.5 font-medium">{s.name}</td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                            {s.startTime} – {s.endTime}
                            {isOvernight && (
                              <span className="ml-1.5 text-[12px] font-medium text-indigo-600">(hôm sau)</span>
                            )}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                            {fmtDuration(duration)}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3.5">
                            <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-[12px] font-semibold text-slate-700">
                              x{Number(s.multiplier || 1.0).toFixed(1)}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <Pill hex={SHIFT_STATUS[s.status].hex}>{SHIFT_STATUS[s.status].label}</Pill>
                          </td>
                          <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                            <RowActions
                              label={`Thao tác với ca ${s.name}`}
                              items={[
                                { label: "Sửa ca mẫu", onClick: () => setEditing(s) },
                                { label: "Xóa ca mẫu", danger: true, onClick: () => setDeleting(s) },
                              ]}
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            <Pagination page={safePage} pageSize={pageSize} total={rows.length} unit="ca" onPage={setPage} onPageSize={setPageSize} sizes={[7, 10, 20]} />
          </>
        ) : tab === "constraints" ? (
          <div className="pb-6">
            <ConstraintsTab saved={constraints} shifts={shifts} onSave={saveConstraints} />
          </div>
        ) : (
          <div className="pb-6">
            <GeneralSettingsTab saved={generalSettings} onSave={saveGeneral} />
          </div>
        )}
      </PageCard>

      {editing && (
        <ShiftFormModal
          key={editing === "new" ? "new" : editing.id}
          shift={editing === "new" ? undefined : editing}
          shifts={shifts}
          onClose={() => setEditing(null)}
          onSubmit={saveShift}
        />
      )}
      <DeleteShiftModal
        shift={deleting}
        lastActive={deleting?.status === "active" && activeCount === 1}
        isUsed={isShiftUsedInSchedule(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={deleteShift}
        onPause={pauseShift}
      />
      {toast && <Toast message={toast} />}
    </>
  );
}