/**
 * Tầng: Trang quản lý (Manager / Leave)
 * Chức năng: Quản lý đơn xin nghỉ của nhân viên (US07, US08)
 * Quy tắc: Dùng chung PageCard (tiêu đề h1 + nút hành động ở hàng 1, mô tả ở hàng 2)
 */

import { employeeRoster } from "../../../services/scheduleService";
import Button from "../../../components/Button";
import { PageCard } from "../../../components/PageKit";
import TablePagination from "../../../components/TablePagination";
import LeaveDetailModal from "./components/LeaveDetailModal";
import RejectLeaveModal from "./components/RejectLeaveModal";
import CreateLeaveModal from "./components/CreateLeaveModal";
import LeaveToolbar from "./LeaveToolbar";
import LeaveTable from "./LeaveTable";
import { NOTICE_STYLE, PAGE_SIZES } from "./leaveShared";
import { useLeaveRequests } from "./hooks/useLeaveRequests";

// Ảnh đại diện cho hộp thoại chi tiết: lấy từ danh sách nhân viên, không có thì dùng chữ cái đầu.
const avatarOf = (id) =>
  employeeRoster.find((e) => e.id === id)?.avatar || `https://ui-avatars.com/api/?background=F1F5F9&color=475569&name=${id}`;

export default function LeavePage() {
  const {
    filters,
    page,
    pageSize,
    selected,
    setSelected,
    candidates,
    loadingCands,
    rejecting,
    setRejecting,
    creating,
    setCreating,
    notice,
    counts,
    coverageRate,
    pageRows,
    rows,
    pageCount,
    setPage,
    handlePageSizeChange,
    handleFilterChange,
    openDetail,
    approve,
    reject,
    pickReplacement,
    answerReplacement,
    cancelRequest,
    openShift,
    createLeave,
    resetData,
  } = useLeaveRequests();

  return (
    <PageCard
      title="Đơn xin nghỉ"
      subtitle={
        <>
          Theo dõi, phê duyệt đơn xin nghỉ và để AI gợi ý người thay ca phù hợp. Tỷ lệ lấp ca bằng AI:{" "}
          <b className="font-semibold tabular-nums text-slate-700">{coverageRate}%</b>
        </>
      }
      actions={
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="md" onClick={resetData}>
            Đặt lại dữ liệu mẫu
          </Button>
          <Button type="button" size="md" onClick={() => setCreating(true)}>
            + Tạo đơn xin nghỉ
          </Button>
        </div>
      }
    >
      <div>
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
          <p className="py-10 text-center text-[15px] text-slate-500">
            Không có đơn xin nghỉ phù hợp với bộ lọc hiện tại.
          </p>
        ) : (
          <LeaveTable rows={pageRows} onOpen={openDetail} onApprove={approve} onReject={setRejecting} />
        )}

        {/* PHÂN TRANG */}
        {rows.length > 0 && (
          <TablePagination
            page={page}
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
      <RejectLeaveModal
        key={rejecting?.id}
        item={rejecting}
        onClose={() => setRejecting(null)}
        onConfirm={reject}
      />
      {creating && (
        <CreateLeaveModal
          employees={employeeRoster}
          onClose={() => setCreating(false)}
          onSubmit={createLeave}
        />
      )}
    </PageCard>
  );
}
