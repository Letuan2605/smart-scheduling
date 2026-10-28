/**
 * File: src/pages/employees/OpenShiftPage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Xem và nhận ca trực mở (US19)
 */
import { useState, useEffect, useCallback, useMemo } from "react";
import { Sparkles, Clock, CheckCircle2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  getOpenShifts,
  claimOpenShift,
  subscribeOpenShift,
  fmtDate,
  weekdayOf,
} from "../../services/openShiftService.js";
import {
  PageCard,
  PageHeader,
  Toolbar,
  SearchInput,
  Alert,
  StatusPill,
} from "../../components/PageKit.jsx";
import StatusTabs from "../../components/StatusTabs.jsx";
import Table from "../../components/Table.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";

const TABS = [
  { id: "all", label: "Tất cả" },
  { id: "open", label: "Có thể nhận" },
  { id: "my_claims", label: "Ca tôi đã nhận" },
];

export default function OpenShiftPage() {
  const { user } = useAuth();
  const currentEmployeeId = user?.employeeId || user?.id || "NV001";

  const [shifts, setShifts] = useState([]);
  const [tab, setTab] = useState("all");
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [confirmShift, setConfirmShift] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getOpenShifts();
      setShifts(list || []);
    } catch (err) {
      setAlert({ type: "error", message: err.message || "Không thể tải danh sách ca mở." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const unsub = subscribeOpenShift(() => {
      loadData();
    });
    return unsub;
  }, [loadData]);

  // Bộ đếm tab
  const tabCounts = useMemo(() => {
    const total = shifts.filter((s) => !s.cancelled).length;
    const openCount = shifts.filter(
      (s) => !s.cancelled && (s.claims?.length || 0) < s.needed
    ).length;
    const myCount = shifts.filter(
      (s) => !s.cancelled && s.claims?.some((c) => c.employeeId === currentEmployeeId)
    ).length;
    return { all: total, open: openCount, my_claims: myCount };
  }, [shifts, currentEmployeeId]);

  // Lọc theo tab & keyword
  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      if (s.cancelled) return false;
      const claimedByMe = s.claims?.some((c) => c.employeeId === currentEmployeeId);
      const isFull = (s.claims?.length || 0) >= s.needed;

      if (tab === "open" && isFull) return false;
      if (tab === "my_claims" && !claimedByMe) return false;

      if (keyword.trim()) {
        const q = keyword.toLowerCase();
        const text = `${s.id} ${s.shiftName} ${s.role} ${s.date}`.toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [shifts, tab, keyword, currentEmployeeId]);

  // Xử lý bấm nhận ca
  const handleOpenClaimModal = (shift) => {
    setAlert(null);
    setConfirmShift(shift);
  };

  const handleConfirmClaim = async () => {
    if (!confirmShift || submitting) return;
    setSubmitting(true);
    setAlert(null);

    const employeePayload = {
      employeeId: currentEmployeeId,
      name: user?.name || "Nhân viên",
      phone: user?.phone || "",
      roleTags: user?.roleTags || (user?.roleTag ? [user.roleTag] : [user?.role || "Phục vụ"]),
      status: user?.status || "Đang làm việc",
    };

    try {
      const res = await claimOpenShift(
        confirmShift.id,
        employeePayload,
        confirmShift.version
      );
      setAlert({
        type: "success",
        message: `Nhận ca ${confirmShift.id} (${confirmShift.shiftName} ngày ${fmtDate(confirmShift.date)}) thành công! Thưởng: +${(res.bonus || 0).toLocaleString("vi-VN")} đ.`,
      });
      setConfirmShift(null);
      await loadData();
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Không thể nhận ca trực mở. Vui lòng thử lại.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  // Định nghĩa cột bảng dữ liệu
  const columns = useMemo(
    () => [
      {
        key: "id",
        label: "Mã ca",
        className: "w-24 font-semibold text-slate-900",
      },
      {
        key: "date",
        label: "Ngày trực",
        render: (row) => (
          <div>
            <div className="font-medium text-slate-800">
              {weekdayOf(row.date)}, {fmtDate(row.date)}
            </div>
            <div className="text-xs text-slate-500">{row.date}</div>
          </div>
        ),
      },
      {
        key: "shift",
        label: "Ca làm việc",
        render: (row) => (
          <div>
            <span className="font-semibold text-slate-800">Ca {row.shiftName}</span>
            <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
              <Clock className="w-3 h-3" />
              <span>{row.startTime} – {row.endTime}</span>
            </div>
          </div>
        ),
      },
      {
        key: "role",
        label: "Vai trò",
        render: (row) => (
          <span className="inline-block px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-100 text-slate-700">
            {row.role}
          </span>
        ),
      },
      {
        key: "bonus",
        label: "Thưởng nhận",
        render: (row) =>
          row.bonus > 0 ? (
            <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-xs border border-emerald-200">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              +{(row.bonus).toLocaleString("vi-VN")} đ
            </span>
          ) : (
            <span className="text-xs text-slate-400">—</span>
          ),
      },
      {
        key: "claims",
        label: "Số lượng",
        render: (row) => {
          const claimedCount = row.claims?.length || 0;
          const remain = Math.max(0, row.needed - claimedCount);
          return (
            <div className="text-xs">
              <span className="font-medium text-slate-700">
                {claimedCount}/{row.needed}
              </span>
              <span className="text-slate-400 ml-1.5">(Còn {remain})</span>
            </div>
          );
        },
      },
      {
        key: "status",
        label: "Trạng thái",
        render: (row) => {
          const claimedByMe = row.claims?.some((c) => c.employeeId === currentEmployeeId);
          if (claimedByMe) {
            return <StatusPill tone="success">Bạn đã nhận</StatusPill>;
          }
          if ((row.claims?.length || 0) >= row.needed) {
            return <StatusPill tone="neutral">Đã đủ người</StatusPill>;
          }
          return <StatusPill tone="primary">Có thể nhận</StatusPill>;
        },
      },
      {
        key: "action",
        label: "Thao tác",
        align: "right",
        render: (row) => {
          const claimedByMe = row.claims?.some((c) => c.employeeId === currentEmployeeId);
          const isFull = (row.claims?.length || 0) >= row.needed;

          if (claimedByMe) {
            return (
              <span className="text-xs text-emerald-700 font-medium inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Đã đăng ký
              </span>
            );
          }
          if (isFull) {
            return (
              <Button size="sm" variant="ghost" disabled>
                Đủ người
              </Button>
            );
          }
          return (
            <Button
              size="sm"
              variant="primary"
              onClick={() => handleOpenClaimModal(row)}
            >
              Nhận ca
            </Button>
          );
        },
      },
    ],
    [currentEmployeeId]
  );

  return (
    <div className="space-y-4">
      {/* 1. Tiêu đề chuẩn */}
      <PageHeader
        title="Ca trực mở"
        subtitle="Danh sách các ca trực đang cần thêm nhân viên. Nhận ca để gia tăng thu nhập và tiền thưởng."
      />

      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* 2. Khung nội dung */}
      <PageCard>
        {/* Toolbar chuẩn */}
        <Toolbar
          left={
            <StatusTabs
              tabs={TABS}
              value={tab}
              onChange={setTab}
              counts={tabCounts}
            />
          }
          right={
            <SearchInput
              value={keyword}
              onChange={setKeyword}
              placeholder="Tìm theo mã ca, vai trò, ngày..."
            />
          }
        />

        {/* Bảng dữ liệu Clean Table */}
        <div className="mt-4">
          <Table
            columns={columns}
            rows={filteredShifts}
            variant="clean"
            minWidth={850}
          />
        </div>

        {filteredShifts.length === 0 && !loading && (
          <div className="py-12 text-center text-sm text-slate-500">
            Không có ca trực mở nào phù hợp với bộ lọc hiện tại.
          </div>
        )}
      </PageCard>

      {/* Modal xác nhận nhận ca */}
      <Modal
        open={Boolean(confirmShift)}
        onClose={() => setConfirmShift(null)}
        title="Xác nhận nhận ca trực mở"
        size="md"
      >
        {confirmShift && (
          <div className="space-y-4 py-1 text-sm">
            <p className="text-slate-600">
              Bạn có chắc chắn muốn đăng ký nhận ca trực này không? Sau khi xác nhận, ca sẽ tự động được thêm vào lịch làm việc và bảng tính lương của bạn.
            </p>

            <div className="p-3 bg-slate-50 rounded-xl space-y-2 border border-slate-200">
              <div className="flex justify-between">
                <span className="text-slate-500">Mã ca:</span>
                <span className="font-semibold text-slate-800">{confirmShift.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ngày làm việc:</span>
                <span className="font-semibold text-slate-800">
                  {weekdayOf(confirmShift.date)}, {fmtDate(confirmShift.date)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ca & Giờ:</span>
                <span className="font-semibold text-slate-800">
                  Ca {confirmShift.shiftName} ({confirmShift.startTime} – {confirmShift.endTime})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Vai trò:</span>
                <span className="font-semibold text-[#3F62C4]">{confirmShift.role}</span>
              </div>
              {confirmShift.bonus > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold pt-1 border-t border-slate-200">
                  <span>Tiền thưởng thêm:</span>
                  <span>+{(confirmShift.bonus).toLocaleString("vi-VN")} đ</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmShift(null)}
                disabled={submitting}
              >
                Hủy bỏ
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmClaim}
                disabled={submitting}
              >
                {submitting ? "Đang xử lý..." : "Xác nhận nhận ca"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
