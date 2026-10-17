import { useCallback, useEffect, useState } from "react";
import { RotateCw, Sparkles } from "lucide-react";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { Avatar, StatusPill } from "../../../components/Tablekit";
import { confirmReplacement, getReplacementSuggestions } from "../../../services/replacementService";

// Khung "Gợi ý người thay thế" trong chi tiết yêu cầu nghỉ (US18 / FR08). Đặt cạnh LeavePage.jsx.
//
// Cách dùng (chỉ hiện khi yêu cầu còn Pending Approval hoặc Approved và chưa có người thay):
//   <ReplacementSuggestions
//     request={request}                  // cần: id, employeeName, shiftName, date
//     onConfirmed={(candidate) => ...}   // cập nhật trạng thái yêu cầu thành "Replacement Confirmed"
//     onCreateOpenShift={() => ...}      // chuyển sang tạo Open Shift khi không có ứng viên
//   />

const ROLE_LABEL = { Barista: "Pha chế", Cashier: "Thu ngân", Shift_Leader: "Quản lý ca", Kitchen: "Bếp" };
const scoreHex = (n) => (n >= 80 ? "#10b981" : n >= 60 ? "#f59e0b" : "#f43f5e");

export default function ReplacementSuggestions({ request, onConfirmed, onCreateOpenShift }) {
  const [state, setState] = useState({ status: "loading", list: [] }); // loading | ready | error
  const [picked, setPicked] = useState(null); // ứng viên đang chờ xác nhận
  const [done, setDone] = useState(null); // ứng viên đã được chọn
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Tự tải khi mở; nút "Thử lại" gọi lại hàm này
  const load = useCallback(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setState({ status: "loading", list: [] });
    });
    getReplacementSuggestions(request.id)
      .then((list) => !cancelled && setState({ status: "ready", list }))
      .catch(() => !cancelled && setState({ status: "error", list: [] }));
    return () => {
      cancelled = true;
    };
  }, [request.id]);

  useEffect(load, [load]);

  const confirm = async () => {
    setSaving(true);
    setSaveError("");
    try {
      await confirmReplacement(request.id, picked.id);
      setDone(picked);
      onConfirmed?.(picked);
      setPicked(null);
    } catch {
      setSaveError("Không xác nhận được người thay thế. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  const closeConfirm = () => {
    setPicked(null);
    setSaveError("");
  };

  const { status, list } = state;

  return (
    <section className="rounded-xl border border-slate-200 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-[14px] font-semibold text-slate-900">
          <Sparkles size={16} /> Gợi ý người thay thế
        </h3>
        <span className="text-[12px] text-slate-500">AI chỉ gợi ý, bạn là người quyết định</span>
      </div>

      {done ? (
        <p role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-900">
          Đã chọn <b>{done.name}</b> thay thế. Lịch đã được cập nhật và hai nhân viên sẽ nhận thông báo.
        </p>
      ) : status === "loading" ? (
        <p className="animate-pulse py-6 text-center text-[14px] text-slate-500">Đang phân tích…</p>
      ) : status === "error" ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-[14px] text-rose-900">
          Không tải được gợi ý người thay thế.
          <Button type="button" variant="outline" size="lg" onClick={load} icon={<RotateCw size={14} />}>Thử lại</Button>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 px-4 py-3 text-[14px] text-slate-700">
          Không tìm thấy ứng viên phù hợp
          <Button type="button" variant="outline" size="lg" onClick={onCreateOpenShift}>Tạo Open Shift</Button>
        </div>
      ) : (
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 px-3 py-3">
              <Avatar name={c.name} />
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 text-[14px] font-medium text-slate-900">
                  {c.name}
                  <span className="text-[12px] font-normal text-slate-500">{ROLE_LABEL[c.roleTag] ?? c.roleTag}</span>
                </p>
                <p className="mt-0.5 text-[12px] text-slate-500">{c.reasons.join(" • ")}</p>
              </div>
              <StatusPill hex={scoreHex(c.score)}>{c.score}/100</StatusPill>
              <Button type="button" variant="outline" size="lg" onClick={() => setPicked(c)}>Chọn thay thế</Button>
            </li>
          ))}
        </ul>
      )}

      {/* Hộp thoại xác nhận */}
      <Modal open={!!picked} title="Xác nhận người thay thế" onClose={closeConfirm}>
        <div className="space-y-4">
          {saveError && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-[14px] text-rose-800">{saveError}</p>}
          <p className="text-[14px] text-slate-700">
            Chọn <b className="text-slate-900">{picked?.name}</b> thay <b className="text-slate-900">{request.employeeName}</b> ở {request.shiftName} ({request.date})?
            Lịch sẽ được cập nhật và hai nhân viên sẽ nhận thông báo.
          </p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" size="lg" onClick={closeConfirm}>Hủy</Button>
            <Button type="button" onClick={confirm} loading={saving}>Xác nhận</Button>
          </div>
        </div>
      </Modal>
    </section>
  );
}