import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import Button from "../../../components/Button";
import TablePagination from "../../../components/TablePagination";
import { RowActions, StatusPill } from "../../../components/Tablekit";
import { inputClass } from "../../../components/FilterBar";
import { cancelOpenShift, createOpenShift, getOpenShifts, updateOpenShift } from "../../../services/openShiftService";
import { getShiftConfig } from "../../../services/shiftConfigService";
import { fromPayload } from "../shiftconfig/Shiftconfigdata";
import { formatMoney } from "../../../utils/format";
import { ROLES, dayLabel, getCancelRule, getEditRule, statusOf, weekdayOf, fmtDate } from "../../../utils/openShiftRules";
import { CancelOpenShiftModal, OpenShiftFormModal } from "./OpenShiftModals";
import ShiftDetailModal from "./ShiftDetailModal";
import { PAGE_SIZES, STATUS, TABS, compareShifts, prefillFromSchedule } from "./openShiftData";

// Ca trực mở: quản lý đăng ca còn thiếu người -> nhân viên tự bấm "Nhận ca" (ai nhận trước được trước, không cần duyệt).
// Bố cục đồng bộ với trang Quản lý nhân viên.
// Trang này giữ dữ liệu và các thao tác của quản lý; hộp thoại nằm ở OpenShiftModals.jsx và ShiftDetailModal.jsx,
// quy tắc ở utils/openShiftRules.js. Việc nhận ca là của màn hình Staff (services/openShiftService.js: claimOpenShift).

const th = "px-4 py-3 text-left text-[13px] font-semibold text-slate-600";
const NOTICE = {
  success: "border-emerald-200 bg-emerald-50 text-emerald-900",
  error: "border-rose-200 bg-rose-50 text-rose-900",
};
const DEFAULT_FILTERS = { status: "all", q: "", role: "all" };

export default function OpenShiftPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const fromSchedule = location.state?.shift; // ca thiếu người chuyển từ trang Tạo lịch

  const [shifts, setShifts] = useState([]);
  const [catalog, setCatalog] = useState([]); // các ca đang hoạt động (trang Ca & ràng buộc)
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);

  const [form, setForm] = useState(fromSchedule ? { shift: null } : null); // null = đóng | { shift } mở/sửa ca
  const [detailId, setDetailId] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [notice, setNotice] = useState(null); // { message, type }

  useEffect(() => {
    Promise.all([getOpenShifts(), getShiftConfig().catch(() => ({}))])
      .then(([list, cfg]) => {
        setShifts(list);
        setCatalog(fromPayload(cfg).shifts.filter((s) => s.status === "active"));
      })
      .catch(() => setLoadError("Không tải được danh sách ca trực mở."))
      .finally(() => setLoading(false));
    if (fromSchedule) navigate(location.pathname, { replace: true, state: null }); // reload không mở lại form
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const [prevFilterKey, setPrevFilterKey] = useState("");
  const currentFilterKey = `${JSON.stringify(filters)}|${pageSize}`;
  if (prevFilterKey !== currentFilterKey) {
    setPrevFilterKey(currentFilterKey);
    setPage(1);
  }

  // Chạy một thao tác: tải lại danh sách khi xong, báo kết quả. Trả về true nếu thành công.
  const act = async (fn, success) => {
    try {
      await fn();
      setShifts(await getOpenShifts());
      setNotice({ message: success, type: "success" });
      return true;
    } catch (err) {
      setNotice({ message: err.business ? err.message : "Không thực hiện được, vui lòng thử lại.", type: "error" });
      return false;
    }
  };

  const saveForm = async (payload) => {
    const ok = await act(() => (payload.id ? updateOpenShift(payload) : createOpenShift(payload)), payload.id ? "Đã cập nhật ca trực mở." : "Đã mở ca trực mới.");
    if (ok) setForm(null);
  };

  const confirmCancel = async (shift) => {
    const ok = await act(() => cancelOpenShift(shift.id), "Đã hủy ca trực mở.");
    if (ok) setCancelling(null);
  };

  // ---------- lọc + phân trang ----------
  // Số ca trên các tab tính sau khi áp dụng ô tìm kiếm và Role_Tag (giống các trang khác).
  const baseFiltered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return shifts.filter(
      (s) =>
        (filters.role === "all" || s.role === filters.role) &&
        (!q || [s.shiftName, s.role, fmtDate(s.date), weekdayOf(s.date), ...s.claims.map((c) => c.name)].some((v) => v.toLowerCase().includes(q)))
    );
  }, [shifts, filters.q, filters.role]);

  const countOf = (tab) => (tab === "all" ? baseFiltered : baseFiltered.filter((s) => statusOf(s) === tab)).length;
  const rows = baseFiltered.filter((s) => filters.status === "all" || statusOf(s) === filters.status).sort((a, b) => compareShifts(a, b, statusOf));
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);
  const canClear = filters.q !== "" || filters.role !== "all" || filters.status !== "all";
  const openCount = shifts.filter((s) => statusOf(s) === "open").length;
  const detail = shifts.find((s) => s.id === detailId) ?? null;

  const menuItems = (s) => {
    const edit = getEditRule(s);
    const cancel = getCancelRule(s);
    return [
      { label: "Xem chi tiết", onClick: () => setDetailId(s.id) },
      { label: "Sửa ca trực", disabled: !edit.allowed, onClick: () => setForm({ shift: s }) },
      { label: "Hủy ca trực", danger: true, disabled: !cancel.allowed, onClick: () => setCancelling(s) },
    ];
  };

  return (
    <div className="flex min-h-[calc(100vh-9.75rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* TIÊU ĐỀ */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
        <div>
          <h1 className="text-[18px] font-semibold leading-tight text-slate-900">Ca trực mở</h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Các ca còn thiếu nhân viên. Nhân viên đủ điều kiện tự nhận ca, ai nhận trước được trước. Đang mở:{" "}
            <b className="font-semibold tabular-nums text-slate-700">{openCount}</b> ca
          </p>
        </div>
        <Button type="button" size="lg" icon={<Plus size={16} />} onClick={() => setForm({ shift: null })}>Mở ca trực</Button>
      </div>

      <div className="flex flex-1 flex-col px-6">
        {notice && (
          <div role={notice.type === "error" ? "alert" : "status"} className={`mt-4 rounded-lg border px-4 py-3 text-[14px] ${NOTICE[notice.type]}`}>
            {notice.message}
          </div>
        )}

        {/* TAB TRẠNG THÁI + BỘ LỌC */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 pt-5">
          <div className="inline-flex flex-wrap rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[14px]">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={filters.status === id}
                onClick={() => setFilters({ ...filters, status: id })}
                className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 font-medium transition-colors ${filters.status === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-900"}`}
              >
                {label}
                <span className="text-[12px] tabular-nums text-slate-400">{countOf(id)}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              value={filters.q}
              onChange={(e) => setFilters({ ...filters, q: e.target.value })}
              placeholder="Tìm ca, ngày hoặc tên nhân viên..."
              aria-label="Tìm ca trực mở"
              className="h-10 w-full rounded-lg border border-slate-200 px-3 text-[14px] outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-4 focus:ring-slate-100 sm:w-72"
            />
            <div className="w-44">
              <select aria-label="Role_Tag" value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })} className={inputClass}>
                <option value="all">Tất cả Role_Tag</option>
                {ROLES.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            {canClear && <Button type="button" variant="ghost" size="lg" onClick={() => setFilters(DEFAULT_FILTERS)}>Xóa bộ lọc</Button>}
          </div>
        </div>

        {/* BẢNG */}
        {loading ? (
          <p className="py-16 text-center text-[15px] text-slate-500">Đang tải ca trực mở...</p>
        ) : loadError ? (
          <p role="alert" className="py-16 text-center text-[15px] text-rose-700">{loadError}</p>
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-[15px] text-slate-500">
            {shifts.length === 0 ? "Chưa có ca trực mở nào. Bấm “Mở ca trực” để tạo." : "Không có ca trực mở phù hợp với bộ lọc hiện tại."}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-[14px]">
              <thead>
                <tr className="bg-slate-50">
                  <th className={`${th} rounded-l-lg`}>Ngày</th>
                  <th className={th}>Ca</th>
                  <th className={th}>Role_Tag</th>
                  <th className={th}>Thưởng</th>
                  <th className={th}>Đã nhận / Cần</th>
                  <th className={th}>Người nhận</th>
                  <th className={th}>Trạng thái</th>
                  <th className={`${th} rounded-r-lg`} />
                </tr>
              </thead>
              <tbody>
                {pageRows.map((s) => {
                  const st = statusOf(s);
                  return (
                    <tr key={s.id} onClick={() => setDetailId(s.id)} className="cursor-pointer border-b border-slate-100 text-slate-900 transition-colors last:border-0 hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="block font-medium">{weekdayOf(s.date)}</span>
                        <span className="block text-[12px] text-slate-500">{fmtDate(s.date)}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <span className="block font-medium">{s.shiftName}</span>
                        <span className="block text-[12px] tabular-nums text-slate-500">{s.startTime} – {s.endTime}</span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">{s.role}</td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">
                        {s.bonus > 0 ? formatMoney(s.bonus) : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{s.claims.length} / {s.needed}</td>
                      <td className="px-4 py-3.5">
                        {s.claims.length > 0 ? s.claims.map((c) => c.name).join(", ") : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3.5"><StatusPill hex={STATUS[st].hex}>{STATUS[st].label}</StatusPill></td>
                      <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <RowActions label={`Thao tác với ca ${s.shiftName} ${dayLabel(s.date)}`} items={menuItems(s)} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* PHÂN TRANG */}
        <div className="mt-auto">
          {rows.length > 0 && (
            <TablePagination
              page={safePage}
              pageCount={pageCount}
              pageSize={pageSize}
              total={rows.length}
              unit="ca trực"
              pageSizes={PAGE_SIZES}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          )}
        </div>
      </div>

      {form && !loading && (
        <OpenShiftFormModal
          key={form.shift?.id ?? "new"}
          shift={form.shift ?? undefined}
          shifts={shifts}
          catalog={catalog}
          prefill={fromSchedule && !form.shift ? prefillFromSchedule(fromSchedule, catalog) : undefined}
          onClose={() => setForm(null)}
          onSubmit={saveForm}
        />
      )}
      <ShiftDetailModal
        shift={detail}
        onClose={() => setDetailId(null)}
        onEdit={(s) => { setDetailId(null); setForm({ shift: s }); }}
        onCancel={(s) => { setDetailId(null); setCancelling(s); }}
      />
      <CancelOpenShiftModal shift={cancelling} onClose={() => setCancelling(null)} onConfirm={confirmCancel} />
    </div>
  );
}