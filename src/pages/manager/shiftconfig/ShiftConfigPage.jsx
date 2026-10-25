import { CheckCircle2, Plus } from "lucide-react";
import Button from "../../../components/Button";
import { PageCard, SearchInput, StatusTabs, Toolbar, Alert } from "../../../components/PageKit";
import { inputClass } from "../../../components/FilterBar";
import { SHIFT_STATUS } from "./shiftConfigData";
import ConstraintsTab from "./components/ConstraintsTab";
import GeneralSettingsTab from "./components/GeneralSettingsTab";
import ShiftTemplatesTab from "./components/ShiftTemplatesTab";
import { ShiftFormModal, DeleteShiftModal } from "./components/ShiftModals";
import { useShiftConfig } from "./hooks/useShiftConfig";

function Toast({ message }) {
  return (
    <div role="status" className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-[14px] font-medium text-white shadow-lg">
      <CheckCircle2 size={16} className="text-emerald-400" />
      {message}
    </div>
  );
}

export default function ShiftConfigPage() {
  const {
    tab,
    setTab,
    shifts,
    constraints,
    generalSettings,
    loading,
    offline,
    filters,
    setFilters,
    page,
    setPage,
    pageSize,
    setPageSize,
    editing,
    setEditing,
    deleting,
    setDeleting,
    toast,
    rows,
    pageRows,
    canClear,
    resetFilters,
    isShiftUsedInSchedule,
    saveShift,
    pauseShift,
    deleteShift,
    saveConstraints,
    saveGeneral,
    tabs,
  } = useShiftConfig();

  const statusCounts = Object.fromEntries(tabs.map(([id, , count]) => [id, count]));
  const tabDefs = tabs.map(([id, label]) => [id, label]);

  return (
    <>
      <PageCard
        title="Ca & ràng buộc"
        subtitle="Ca làm việc mẫu, quy tắc xếp lịch tự động và cấu hình chung hệ thống."
        actions={
          tab === "shifts" && (
            <Button type="button" size="md" icon={<Plus size={16} />} onClick={() => setEditing("new")}>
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

        {/* TAB + BỘ LỌC (Toolbar chuẩn) */}
        <Toolbar
          left={<StatusTabs tabs={tabDefs} value={tab} onChange={setTab} counts={statusCounts} />}
          right={
            tab === "shifts" ? (
              <>
                <SearchInput
                  value={filters.q}
                  onChange={(val) => {
                    setFilters((f) => ({ ...f, q: val }));
                    setPage(1);
                  }}
                  placeholder="Tìm tên ca..."
                  size="md"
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
                  <Button type="button" variant="ghost" size="md" onClick={resetFilters}>
                    Xóa bộ lọc
                  </Button>
                )}
              </>
            ) : null
          }
        />

        {loading ? (
          <p className="py-16 text-center text-[15px] text-slate-500">Đang tải cấu hình...</p>
        ) : tab === "shifts" ? (
          <ShiftTemplatesTab
            shifts={shifts}
            rows={rows}
            pageRows={pageRows}
            page={page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
            onEdit={setEditing}
            onDelete={setDeleting}
          />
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
          shift={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSave={saveShift}
        />
      )}

      {deleting && (
        <DeleteShiftModal
          shift={deleting}
          inUse={isShiftUsedInSchedule(deleting.id)}
          onClose={() => setDeleting(null)}
          onConfirmDelete={deleteShift}
          onConfirmPause={pauseShift}
        />
      )}

      {toast && <Toast message={toast} />}
    </>
  );
}
