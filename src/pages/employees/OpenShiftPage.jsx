// =============================================================================
// File: src/pages/employees/OpenShiftPage.jsx
// Tầng: UI - Màn hình Ca trực mở cho nhân viên (Staff) (US18, US19)
// Cho phép nhân viên xem danh sách ca mở và bấm nhận ca (kèm thưởng Open Shift)
// =============================================================================

import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  getOpenShifts,
  claimOpenShift,
  subscribeOpenShift,
  isClaimedBy,
  dayLabel,
} from "../../services/openShiftService";
import { PageCard, StatusPill, Alert } from "../../components/PageKit";
import Button from "../../components/Button";

export default function EmployeeOpenShiftPage() {
  const { user } = useAuth();
  const [shifts, setShifts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState(null);

  const loadData = () => {
    getOpenShifts()
      .then((list) => setShifts(list || []))
      .catch(() => setError("Không tải được danh sách ca trực mở."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    return subscribeOpenShift(loadData);
  }, []);

  const handleClaim = async (shift) => {
    setError(null);
    try {
      const staffMember = {
        employeeId: user?.employeeId || "NV001",
        name: user?.name || "Nhân viên",
        roleTags: user?.roleTags || [user?.role || "Phục vụ"],
      };
      await claimOpenShift(shift.id, staffMember, shift.version);
      setNotice(`Bạn đã nhận ca ${shift.shiftName} ngày ${dayLabel(shift.date)} thành công! Ca đã được thêm vào lịch và chấm công.`);
      loadData();
    } catch (err) {
      setError(err?.message || "Không thể nhận ca. Vui lòng thử lại.");
    }
  };

  const activeShifts = shifts.filter((s) => !s.cancelled);

  return (
    <PageCard
      title="Ca trực mở"
      subtitle="Danh sách các ca làm việc còn trống đang mở để nhân viên nhận thêm (kèm thưởng khuyến khích)."
    >
      {notice && (
        <Alert tone="success" className="mb-4">
          {notice}
        </Alert>
      )}
      {error && (
        <Alert tone="error" className="mb-4">
          {error}
        </Alert>
      )}

      {loading ? (
        <div className="py-8 text-center text-slate-500">Đang tải danh sách ca mở...</div>
      ) : activeShifts.length === 0 ? (
        <div className="py-8 text-center text-slate-500">Hiện tại không có ca trực mở nào.</div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-slate-200 bg-slate-50 text-[13px] font-semibold text-slate-700">
              <tr>
                <th className="px-4 py-3">Ngày trực</th>
                <th className="px-4 py-3">Ca làm việc</th>
                <th className="px-4 py-3">Vai trò yêu cầu</th>
                <th className="px-4 py-3">Thưởng khuyến khích</th>
                <th className="px-4 py-3">Số lượng cần</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeShifts.map((s) => {
                const claimed = isClaimedBy(s, user?.employeeId || "NV001");
                const bonusText = Number(s.bonus) > 0 ? `${Number(s.bonus).toLocaleString("vi-VN")}đ` : "—";
                return (
                  <tr key={s.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3 font-medium text-slate-900">{dayLabel(s.date)}</td>
                    <td className="px-4 py-3">
                      <div>Ca {s.shiftName}</div>
                      <div className="text-xs text-slate-500">{s.startTime} – {s.endTime}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {s.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">{bonusText}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {s.claims?.length || 0} / {s.needed} người
                    </td>
                    <td className="px-4 py-3 text-right">
                      {claimed ? (
                        <StatusPill tone="success">Đã nhận ca</StatusPill>
                      ) : (s.claims?.length || 0) >= s.needed ? (
                        <StatusPill tone="neutral">Đã đủ người</StatusPill>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => handleClaim(s)}
                        >
                          Nhận ca
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </PageCard>
  );
}
