import { useEffect, useMemo, useState } from "react";
import {
  getLeaveRequests,
  approveLeave,
  rejectLeave,
  requestReplacement,
  respondReplacement,
  cancelReplacementRequest,
  createOpenShiftFromLeave,
  submitLeave,
  resetMockLeaveData,
} from "../../../services/leaveService";
import { getAIReplacementCandidates, initialLeaveRequests, getSavedLeaveRequests } from "../../../mocks/leaveMockData";
import { employeeRoster } from "../../../mocks/scheduleMockData";
import Button from "../../../components/Button";
import TablePagination from "../../../components/TablePagination";
import { LeaveDetailModal, RejectModal, CreateLeaveModal } from "./LeaveModals";
import LeaveToolbar from "./LeaveToolbar";
import LeaveTable from "./LeaveTable";
import { DEFAULT_FILTERS, NOTICE_STYLE, PAGE_SIZES } from "./leaveShared";

// Đơn xin nghỉ & bố trí người thay - bố cục đồng bộ với trang Quản lý nhân viên.
// Trang này giữ dữ liệu và các thao tác; phần hiển thị nằm trong LeaveToolbar, LeaveTable và LeaveModals.

// Ảnh đại diện cho hộp thoại chi tiết: lấy từ danh sách nhân viên, không có thì dùng chữ cái đầu.
const avatarOf = (id) =>
  employeeRoster.find((e) => e.id === id)?.avatar || `https://ui-avatars.com/api/?background=F1F5F9&color=475569&name=${id}`;

const loadSaved = () => {
  try {
    return getSavedLeaveRequests();
  } catch {
    return initialLeaveRequests;
  }
};

export default function LeavePage() {
  const [requests, setRequests] = useState(loadSaved);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);

  const [selected, setSelected] = useState(null); // đơn đang xem chi tiết
  const [candidates, setCandidates] = useState([]);
  const [loadingCands, setLoadingCands] = useState(false);
  const [rejecting, setRejecting] = useState(null); // đơn đang từ chối
  const [creating, setCreating] = useState(false);
  const [notice, setNotice] = useState(null); // { message, type } hoặc null

  const showNotice = (message, type = "success") => setNotice({ message, type });

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    let cancelled = false;
    getLeaveRequests()
      .then((data) => !cancelled && data && setRequests(data))
      .catch(() => !cancelled && setRequests(initialLeaveRequests));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleFilterChange = (f) => {
    setFilters(f);
    setPage(1);
  };

  const handlePageSizeChange = (s) => {
    setPageSize(s);
    setPage(1);
  };

  // ---------- thao tác ----------
  const replace = (updated) => {
    setRequests((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setSelected((s) => (s?.id === updated.id ? updated : s));
  };

  // Chạy một thao tác, cập nhật danh sách và báo kết quả. Trả về đơn đã cập nhật, hoặc null nếu lỗi.
  // Lỗi nghiệp vụ (đơn sai trạng thái, thiếu lý do...) hiện nguyên văn; lỗi khác hiện câu errMsg.
  const run = async (action, okMsg, errMsg, type = "success") => {
    try {
      const updated = await action();
      replace(updated);
      showNotice(okMsg, type);
      return updated;
    } catch (err) {
      showNotice(err.business ? err.message : errMsg, "error");
      return null;
    }
  };

  // Đơn đã từ chối không cần gợi ý người thay nên không phải tải.
  const openDetail = (req) => {
    setSelected(req);
    setCandidates([]);
    if (req.status === "rejected") return;
    setLoadingCands(true);
    setTimeout(() => {
      setCandidates(getAIReplacementCandidates(req));
      setLoadingCands(false);
    }, 400);
  };

  const approve = (id) =>
    run(() => approveLeave(id, "Quản lý đã phê duyệt đơn xin nghỉ."), "Đã duyệt đơn xin nghỉ.", "Có lỗi xảy ra khi duyệt đơn.");

  const reject = async (reason) => {
    const ok = await run(() => rejectLeave(rejecting.id, reason), "Đã từ chối đơn xin nghỉ.", "Có lỗi xảy ra khi từ chối.", "warning");
    if (ok) setRejecting(null);
  };

  // Chọn người thay chỉ là gửi đề nghị; chưa tính là có người thay cho tới khi họ nhận ca.
  const pickReplacement = (c) =>
    run(
      () => requestReplacement(selected.id, { replacementId: c.id, replacementName: c.name, replacementRole: c.role }),
      `Đã gửi đề nghị nhận ca cho ${c.name}. Chờ xác nhận.`,
      "Có lỗi xảy ra khi gửi đề nghị."
    );

  // Phản hồi của người thay (giả lập). Nếu họ từ chối thì bỏ họ khỏi danh sách gợi ý.
  const answerReplacement = async (accepted) => {
    const updated = await run(
      () => respondReplacement(selected.id, accepted),
      accepted ? "Người thay đã nhận ca." : "Người thay từ chối. Hãy chọn người khác.",
      "Có lỗi xảy ra khi cập nhật phản hồi.",
      accepted ? "success" : "warning"
    );
    if (updated && !accepted) setCandidates(getAIReplacementCandidates(updated));
  };

  const cancelRequest = () =>
    run(() => cancelReplacementRequest(selected.id), "Đã rút đề nghị. Hãy chọn người khác.", "Có lỗi xảy ra khi rút đề nghị.", "info");

  const openShift = () =>
    run(() => createOpenShiftFromLeave(selected.id), "Đã tạo ca trực mở cho toàn đội.", "Có lỗi khi tạo ca trực mở.");

  const createLeave = async (form) => {
    const emp = employeeRoster.find((e) => e.id === form.employeeId) ?? employeeRoster[0];
    const req = await submitLeave({ ...form, employeeName: emp.name, employeeRole: emp.role, roleTag: emp.roleTag });
    setRequests((prev) => [req, ...prev]);
    setCreating(false);
    showNotice("Đã tạo đơn xin nghỉ.");
  };

  const resetData = () => {
    const fresh = resetMockLeaveData();
    setRequests(fresh);
    setSelected((s) => fresh.find((r) => r.id === s?.id) ?? null);
    showNotice("Đã đặt lại dữ liệu mẫu.", "info");
  };

  // ---------- lọc + phân trang ----------
  // Số đơn trên các tab tính sau khi áp dụng ô tìm kiếm / vị trí / loại nghỉ (giống trang nhân viên).
  const baseFiltered = useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return requests.filter(
      (r) =>
        (filters.role === "all" || r.roleTag === filters.role) &&
        (filters.type === "all" || r.leaveType === filters.type) &&
        (!q || [r.employeeName, r.id, r.employeeId, r.reason, r.shiftName].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [requests, filters.q, filters.role, filters.type]);

  const counts = useMemo(() => {
    const by = (s) => baseFiltered.filter((r) => r.status === s).length;
    return {
      all: baseFiltered.length,
      pending: by("pending"),
      approved: by("approved"),
      replacement_pending: by("replacement_pending"),
      replacement_confirmed: by("replacement_confirmed"),
      rejected: by("rejected"),
    };
  }, [baseFiltered]);

  // Tỷ lệ đơn đã duyệt có người thay xác nhận (tính trên toàn bộ đơn)
  const coverageRate = useMemo(() => {
    const by = (s) => requests.filter((r) => r.status === s).length;
    const approvedTotal = by("approved") + by("replacement_pending") + by("replacement_confirmed");
    return approvedTotal ? Math.round((by("replacement_confirmed") / approvedTotal) * 100) : 100;
  }, [requests]);

  const rows = baseFiltered.filter((r) => filters.status === "all" || r.status === filters.status);
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const pageRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* TIÊU ĐỀ */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5">
        <div>
          <h1 className="text-[18px] font-semibold leading-tight text-slate-900">Đơn xin nghỉ</h1>
          <p className="mt-1 text-[14px] text-slate-500">
            Theo dõi, phê duyệt đơn xin nghỉ và để AI gợi ý người thay ca phù hợp. Tỷ lệ lấp ca bằng AI:{" "}
            <b className="font-semibold tabular-nums text-slate-700">{coverageRate}%</b>
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="lg" onClick={resetData}>Đặt lại dữ liệu mẫu</Button>
          <Button type="button" onClick={() => setCreating(true)}>+ Tạo đơn xin nghỉ</Button>
        </div>
      </div>

      <div className="px-6">
        {notice && (
          <div
            role={notice.type === "error" ? "alert" : "status"}
            className={`mt-4 rounded-lg border px-4 py-3 text-[14px] ${NOTICE_STYLE[notice.type] ?? NOTICE_STYLE.success}`}
          >
            {notice.message}
          </div>
        )}

        {/* TAB TRẠNG THÁI + BỘ LỌC */}
        <LeaveToolbar filters={filters} onChange={handleFilterChange} counts={counts} />

        {/* BẢNG */}
        {rows.length === 0 ? (
          <p className="py-10 text-center text-[15px] text-slate-500">Không có đơn xin nghỉ phù hợp với bộ lọc hiện tại.</p>
        ) : (
          <LeaveTable rows={pageRows} onOpen={openDetail} onApprove={approve} onReject={setRejecting} />
        )}

        {/* PHÂN TRANG */}
        {rows.length > 0 && (
          <TablePagination
            page={safePage}
            pageCount={pageCount}
            pageSize={pageSize}
            total={rows.length}
            unit="đơn"
            pageSizes={PAGE_SIZES}
            onPageChange={setPage}
            onPageSizeChange={handlePageSizeChange}
          />
        )}
      </div>

      <LeaveDetailModal
        req={selected}
        avatar={selected && avatarOf(selected.employeeId)}
        candidates={candidates}
        loading={loadingCands}
        onClose={() => setSelected(null)}
        onApprove={approve}
        onReject={setRejecting}
        onPick={pickReplacement}
        onRespond={answerReplacement}
        onCancelRequest={cancelRequest}
        onOpenShift={openShift}
      />
      <RejectModal key={rejecting?.id} item={rejecting} onClose={() => setRejecting(null)} onConfirm={reject} />
      {creating && <CreateLeaveModal employees={employeeRoster} onClose={() => setCreating(false)} onSubmit={createLeave} />}
    </div>
  );
}
