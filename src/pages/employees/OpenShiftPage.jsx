/**
 * File: src/pages/employees/OpenShiftPage.jsx
 * Tầng: Giao diện Staff (Employee Presentation)
 * Nghiệp vụ: Xem và nhận ca trực mở (US19)
 * Thiết kế chuẩn đồng bộ với trang Staff "Đổi ca" (ShiftExchangePage.jsx):
 * - PageHeader độc lập (Breadcrumb, Icon userPlus, Tiêu đề, Mô tả)
 * - MỘT PageCard duy nhất chứa: StatusTabs (Ca còn trống · Ca đã nhận của tôi · Tất cả ca mở), SearchInput + Bộ lọc ca/vai trò
 * - Danh sách dạng bảng Table (variant="clean", minWidth=880), cột theo chuẩn "Đổi ca"
 * - Ca đủ điều kiện xếp trên, ca không đủ điều kiện xếp dưới kèm lý do tiếng Việt rõ ràng
 * - Modal xác nhận nhận ca an toàn kèm Optimistic Locking
 * - Tự động đồng bộ thời gian thực qua useLiveData và subscribeOpenShift
 */

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Check,
  LoaderCircle,
  RefreshCw,
  Sparkles,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext.jsx";
import {
  getOpenShifts,
  claimOpenShift,
  subscribeOpenShift,
  dayLabel,
  fmtDate,
  validateClaim,
} from "../../services/openShiftService.js";
import { useLiveData } from "../../hooks/useLiveData.js";
import {
  PageCard,
  PageHeader,
  SearchInput,
  Alert,
} from "../../components/PageKit.jsx";
import StatusTabs from "../../components/StatusTabs.jsx";
import Table from "../../components/Table.jsx";
import { StatusBadge } from "../../components/TableKit.jsx";
import Button from "../../components/Button.jsx";
import Modal from "../../components/Modal.jsx";
import { getShiftColors } from "../../shared/shiftColors.js";
import STAFF_LAYOUT from "../../shared/layoutTokens.js";

const TABS = [
  { id: "open", label: "Ca phù hợp" },
  { id: "my_claims", label: "Ca đã nhận của tôi" },
];

function stripAccents(str) {
  if (!str) return "";
  return String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

function getShiftDurationHours(startTime, endTime) {
  if (!startTime || !endTime) return "0.0";
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);
  let startMinutes = sh * 60 + (sm || 0);
  let endMinutes = eh * 60 + (em || 0);
  if (endMinutes < startMinutes) {
    endMinutes += 24 * 60;
  }
  return ((endMinutes - startMinutes) / 60).toFixed(1);
}

export default function OpenShiftPage() {
  const { user } = useAuth();
  const currentEmployeeId = user?.employeeId || user?.id || "NV001";

  const userRoleTags = useMemo(() => {
    if (user?.roleTags && Array.isArray(user.roleTags) && user.roleTags.length > 0) {
      return user.roleTags;
    }
    if (user?.roleTag) {
      return [user.roleTag];
    }
    return ["Barista", "Phục vụ", "Thu ngân"];
  }, [user]);

  const actualEmployee = useMemo(
    () => ({
      employeeId: currentEmployeeId,
      name: user?.name || "Nhân viên",
      phone: user?.phone || "",
      roleTags: userRoleTags,
      status: user?.status || "Đang làm việc",
    }),
    [currentEmployeeId, user, userRoleTags]
  );

  const [shifts, setShifts] = useState([]);
  const [tab, setTab] = useState("open");
  const [keyword, setKeyword] = useState("");
  const [shiftFilter, setShiftFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [confirmShift, setConfirmShift] = useState(null);
  const [detailShift, setDetailShift] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((type, message) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), type, message });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const list = await getOpenShifts();
      setShifts(list || []);
    } catch (err) {
      setAlert({
        type: "error",
        message: err.message || "Không thể tải danh sách ca trực mở.",
      });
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

  useLiveData(() => {
    loadData();
  }, [loadData]);

  // Tự động đồng bộ detailShift khi dữ liệu shifts thay đổi
  useEffect(() => {
    if (!detailShift) return;
    const current = shifts.find((s) => s.id === detailShift.id && !s.cancelled);
    if (!current) {
      showToast("info", "Không còn thông tin");
      setDetailShift(null);
    } else if (current !== detailShift) {
      setDetailShift(current);
    }
  }, [shifts, detailShift, showToast]);

  // Bộ đếm tab
  const tabCounts = useMemo(() => {
    const uncancelled = shifts.filter((s) => !s.cancelled);
    const eligibleCount = uncancelled.filter(
      (s) =>
        (s.claims?.length || 0) < s.needed &&
        !s.claims?.some((c) => c.employeeId === currentEmployeeId) &&
        !validateClaim(s, actualEmployee, shifts)
    ).length;
    const myCount = uncancelled.filter((s) =>
      s.claims?.some((c) => c.employeeId === currentEmployeeId)
    ).length;
    return { open: eligibleCount, my_claims: myCount };
  }, [shifts, currentEmployeeId, actualEmployee]);

  // Danh sách các vai trò có trong dữ liệu
  const availableRoles = useMemo(() => {
    const set = new Set();
    shifts.forEach((s) => {
      if (s.role && !s.cancelled) set.add(s.role);
    });
    return Array.from(set);
  }, [shifts]);

  // Lọc theo tab, keyword, shiftFilter, roleFilter
  const filteredShifts = useMemo(() => {
    return shifts.filter((s) => {
      if (s.cancelled) return false;
      const claimedByMe = s.claims?.some((c) => c.employeeId === currentEmployeeId);
      const isFull = (s.claims?.length || 0) >= s.needed;

      if (tab === "open") {
        if (isFull || claimedByMe) return false;
        if (validateClaim(s, actualEmployee, shifts)) return false;
      } else if (tab === "my_claims") {
        if (!claimedByMe) return false;
      }

      if (shiftFilter !== "all" && s.shiftName !== shiftFilter) return false;
      if (roleFilter !== "all" && s.role !== roleFilter) return false;

      if (keyword.trim()) {
        const q = stripAccents(keyword);
        const text = stripAccents(`${s.id} ${s.shiftName} ${s.role} ${s.date} ${dayLabel(s.date)} ${s.note || ""}`);
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [shifts, tab, shiftFilter, roleFilter, keyword, currentEmployeeId, actualEmployee]);

  // Sắp xếp theo ngày
  const sortedShifts = useMemo(() => {
    return [...filteredShifts].sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  }, [filteredShifts]);

  // Xử lý mở Modal xác nhận nhận ca
  const handleOpenClaimModal = (shift) => {
    setAlert(null);
    setConfirmShift(shift);
  };

  // Xác nhận nhận ca với Optimistic Locking
  const handleConfirmClaim = async () => {
    if (!confirmShift || submitting) return;
    setSubmitting(true);
    try {
      const res = await claimOpenShift(
        confirmShift.id,
        actualEmployee,
        confirmShift.version
      );
      if (res?.ok || res?.shift) {
        showToast(
          "success",
          `Nhận ca ${confirmShift.shiftName} ngày ${fmtDate(confirmShift.date)} thành công! Ca đã được thêm vào Lịch của tôi.`
        );
        setConfirmShift(null);
        await loadData();
      }
    } catch (err) {
      const message = err?.message || "Không thể nhận ca. Ca có thể đã có người nhận hoặc bị thay đổi.";
      showToast("error", message);
      setConfirmShift(null);
      await loadData();
    } finally {
      setSubmitting(false);
    }
  };

  // Cấu hình các cột của bảng danh sách ca mở
  const columns = useMemo(
    () => [
      {
        key: "shift",
        label: "Ca làm việc",
        width: "25%",
        align: "left",
        render: (row) => {
          const colors = getShiftColors(row.shiftName);
          return (
            <div className="space-y-0.5 min-w-[140px]">
              <div className="flex items-center gap-1.5 font-medium text-[#0F172A] text-[14px]">
                <span
                  className="h-2 w-2 rounded-full shrink-0"
                  style={{ backgroundColor: colors.border }}
                />
                <span className="tabular-nums">{dayLabel(row.date)}</span>
              </div>
              <div className="text-[13px] text-slate-500 font-normal">
                Ca {row.shiftName} · {row.startTime} – {row.endTime}
              </div>
            </div>
          );
        },
      },
      {
        key: "role",
        label: "Vai trò yêu cầu",
        width: "15%",
        align: "left",
        render: (row) => (
          <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[#D9E8F5] text-[#0F172A] whitespace-nowrap">
            {row.role}
          </span>
        ),
      },
      {
        key: "duration",
        label: "Thời lượng",
        width: "14%",
        align: "left",
        render: (row) => {
          const duration = getShiftDurationHours(row.startTime, row.endTime);
          return (
            <span className="text-[13px] text-slate-700 tabular-nums font-normal whitespace-nowrap">
              {duration} giờ công
            </span>
          );
        },
      },
      {
        key: "bonus",
        label: "Thưởng",
        width: "14%",
        align: "left",
        render: (row) =>
          row.bonus > 0 ? (
            <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[#E8F1F5] text-[#0F172A] tabular-nums whitespace-nowrap">
              +{row.bonus.toLocaleString("vi-VN")} đ
            </span>
          ) : (
            <span className="text-[13px] text-slate-400 font-normal">—</span>
          ),
      },
      {
        key: "note",
        label: "Ghi chú",
        width: "20%",
        align: "left",
        render: (row) => {
          const claimedCount = row.claims?.length || 0;
          const remain = Math.max(0, row.needed - claimedCount);
          return (
            <div className="min-w-[140px] max-w-xs space-y-0.5">
              {row.note ? (
                <span className="line-clamp-2 text-[13px] text-slate-600" title={row.note}>
                  {row.note}
                </span>
              ) : (
                <span className="text-[12.5px] text-slate-400 font-normal">—</span>
              )}
              {remain > 0 && (
                <span className="block text-[11px] text-slate-400">
                  Còn {remain} chỗ
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: "actions",
        label: "Hành động",
        width: "12%",
        align: "center",
        render: (row) => {
          const claimedByMe = row.claims?.some((c) => c.employeeId === currentEmployeeId);
          if (claimedByMe) {
            return (
              <div className="flex items-center justify-center">
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-emerald-700 whitespace-nowrap">
                  <Check className="w-3.5 h-3.5" /> Đã nhận
                </span>
              </div>
            );
          }
          return (
            <div className="flex items-center justify-center">
              <Button
                size="sm"
                variant="primary"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenClaimModal(row);
                }}
                className="whitespace-nowrap"
              >
                Nhận ca
              </Button>
            </div>
          );
        },
      },
    ],
    [currentEmployeeId]
  );

  return (
    <div className={STAFF_LAYOUT.blockGap}>
      {/* 1. PAGEHEADER: Đường dẫn, icon, tiêu đề "Ca trực mở", mô tả chuẩn Staff */}
      <PageHeader
        breadcrumb={["Lịch và ca", "Ca trực mở"]}
        icon="userPlus"
        title="Ca trực mở"
        description="Nhận thêm ca còn trống phù hợp với bạn, ai nhận trước được trước."
      />

      {/* Thông báo Alert lỗi nếu có */}
      {alert && (
        <Alert
          tone={alert.type === "error" ? "error" : "info"}
          action={
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setAlert(null);
                loadData();
              }}
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Thử lại
            </Button>
          }
        >
          <span>{alert.message}</span>
        </Alert>
      )}

      {/* TOAST THÔNG BÁO TỨC THÌ */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`fixed top-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-[14px] shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : toast.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-900"
              : "border-sky-200 bg-sky-50 text-sky-900"
          }`}
        >
          {toast.type === "success" ? (
            <Check className="h-4 w-4 text-emerald-600 shrink-0" />
          ) : toast.type === "error" ? (
            <X className="h-4 w-4 text-rose-600 shrink-0" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
          )}
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="ml-2 text-slate-400 hover:text-slate-600 cursor-pointer p-0.5"
            aria-label="Đóng thông báo"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* 2. MỘT PAGECARD DUY NHẤT CHỨA TOÀN BỘ NỘI DUNG THAO TÁC (KHỚP HOÀN TOÀN ĐỔI CA) */}
      <PageCard className="space-y-4 min-w-0">
        {/* HÀNG 1: StatusTabs | HÀNG 2: SearchInput + Bộ lọc */}
        <div className="space-y-3 min-w-0 w-full">
          <div className="w-full min-w-0 overflow-x-auto pb-1">
            <StatusTabs
              tabs={TABS}
              value={tab}
              onChange={setTab}
              counts={tabCounts}
            />
          </div>

          <div className="w-full min-w-0 pt-1 border-t border-slate-100">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="flex-1 min-w-0">
                <SearchInput
                  value={keyword}
                  onChange={setKeyword}
                  placeholder="Tìm theo ngày, ca, vai trò, ghi chú..."
                  onClear={() => setKeyword("")}
                  className="w-full min-w-0"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <select
                  aria-label="Lọc theo ca"
                  value={shiftFilter}
                  onChange={(e) => setShiftFilter(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13.5px] text-slate-800 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
                >
                  <option value="all">Tất cả ca</option>
                  <option value="Sáng">Ca Sáng</option>
                  <option value="Chiều">Ca Chiều</option>
                  <option value="Tối">Ca Tối</option>
                </select>

                <select
                  aria-label="Lọc theo vai trò"
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-[13.5px] text-slate-800 outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-[#0F172A] cursor-pointer"
                >
                  <option value="all">Tất cả vai trò</option>
                  {availableRoles.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>

                {(keyword || shiftFilter !== "all" || roleFilter !== "all") && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-10 text-[13px] text-slate-500 hover:text-slate-800"
                    onClick={() => {
                      setKeyword("");
                      setShiftFilter("all");
                      setRoleFilter("all");
                    }}
                  >
                    Xóa lọc
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* NỘI DUNG BẢNG DANH SÁCH CA TRỰC MỞ */}
        {loading ? (
          <div className="rounded-xl border border-slate-200/90 bg-white p-12 text-center text-[14px] text-slate-500 flex items-center justify-center gap-2.5 shadow-2xs">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#0F172A]" />
            Đang tải danh sách ca trực mở...
          </div>
        ) : sortedShifts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/40 p-10 text-center">
            <p className="text-[14.5px] font-semibold text-slate-700">
              {keyword || shiftFilter !== "all" || roleFilter !== "all"
                ? "Không có kết quả phù hợp"
                : tab === "my_claims"
                ? "Bạn chưa đăng ký nhận ca trực mở nào."
                : "Hiện chưa có ca trống phù hợp với bạn."}
            </p>
            <p className="mt-1 text-[13px] text-slate-500 font-normal">
              {tab === "my_claims"
                ? "Các ca bạn đăng ký nhận thành công sẽ xuất hiện tại đây."
                : "Hệ thống sẽ tự động cập nhật khi có ca trực mở mới phù hợp với bạn."}
            </p>
          </div>
        ) : (
          <Table
            variant="clean"
            columns={columns}
            rows={sortedShifts}
            minWidth={880}
            onRowClick={(row) => setDetailShift(row)}
            rowAriaLabel={(row) => `Xem chi tiết ca trực mở ${dayLabel(row.date)}`}
          />
        )}
      </PageCard>

      {/* 3. MODAL CHI TIẾT CA TRỰC MỞ (CHUẨN 1 CỘT STAFF) */}
      <Modal
        open={Boolean(detailShift)}
        isOpen={Boolean(detailShift)}
        onClose={() => setDetailShift(null)}
        size="md"
        header={
          detailShift ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#CBE3F0] text-[#0F172A] shrink-0">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-[16px] font-semibold text-[#0F172A]">
                    Chi tiết ca trực mở
                  </h2>
                  {(() => {
                    const claimedByMe = detailShift.claims?.some((c) => c.employeeId === currentEmployeeId);
                    return (
                      <StatusBadge tone={claimedByMe ? "success" : "info"}>
                        {claimedByMe ? "Đã nhận" : "Đang mở"}
                      </StatusBadge>
                    );
                  })()}
                </div>
                <p className="text-[12px] text-slate-500 mt-0.5">
                  Ca {detailShift.shiftName} · {dayLabel(detailShift.date)}
                </p>
              </div>
            </div>
          ) : null
        }
        footer={
          detailShift && (() => {
            const claimedByMe = detailShift.claims?.some((c) => c.employeeId === currentEmployeeId);
            return (
              <div className="flex items-center justify-end gap-2.5 w-full">
                {!claimedByMe && (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      const target = detailShift;
                      setDetailShift(null);
                      handleOpenClaimModal(target);
                    }}
                    icon={<Check className="w-4 h-4" />}
                  >
                    Nhận ca
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setDetailShift(null)}
                >
                  Đóng
                </Button>
              </div>
            );
          })()
        }
      >
        {detailShift && (() => {
          const duration = getShiftDurationHours(detailShift.startTime, detailShift.endTime);
          const claimedCount = detailShift.claims?.length || 0;
          const remainingSlots = Math.max(0, detailShift.needed - claimedCount);

          return (
            <div className="p-6 space-y-4 min-w-0 w-full">
              <dl className="divide-y divide-[#E5ECF1] border-y border-[#E5ECF1]">
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Ngày làm</dt>
                  <dd className="font-medium text-[#0F172A] text-right">{dayLabel(detailShift.date)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Ca làm việc</dt>
                  <dd className="font-medium text-[#0F172A] text-right flex items-center gap-1.5 flex-wrap justify-end">
                    {(() => {
                      const c = getShiftColors(detailShift.shiftName);
                      return (
                        <>
                          <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: c.border }} />
                          <span className="px-1.5 py-0.5 rounded text-xs" style={{ backgroundColor: c.bg, color: c.text }}>
                            Ca {detailShift.shiftName}
                          </span>
                          <span className="text-slate-500 text-xs">({detailShift.startTime} – {detailShift.endTime})</span>
                        </>
                      );
                    })()}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Thời lượng</dt>
                  <dd className="font-medium text-[#0F172A] text-right">{duration} giờ</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                  <dt className="text-slate-500">Vai trò yêu cầu</dt>
                  <dd className="text-right">
                    <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[#D9E8F5] text-[#0F172A]">
                      {detailShift.role}
                    </span>
                  </dd>
                </div>
                {detailShift.bonus > 0 && (
                  <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                    <dt className="text-slate-500">Thưởng</dt>
                    <dd className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-[#E8F1F5] text-[#0F172A]">
                        +{detailShift.bonus.toLocaleString("vi-VN")} đ
                      </span>
                    </dd>
                  </div>
                )}
                {remainingSlots > 0 && (
                  <div className="flex items-center justify-between gap-4 py-2.5 text-[14px]">
                    <dt className="text-slate-500">Chỗ trống</dt>
                    <dd className="font-medium text-[#0F172A] text-right">Còn {remainingSlots} chỗ</dd>
                  </div>
                )}
              </dl>

              {detailShift.note && detailShift.note.trim() && (
                <div>
                  <h4 className="text-[14px] font-medium text-[#0F172A] mb-1.5">Ghi chú</h4>
                  <div className="bg-[#F4F7F9] border border-[#E5ECF1] rounded-xl p-3 text-[13.5px] text-[#0F172A] leading-relaxed break-words">
                    {detailShift.note}
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </Modal>

      {/* MODAL XÁC NHẬN NHẬN CA TRỰC MỞ (US19) */}
      <Modal
        open={Boolean(confirmShift)}
        isOpen={Boolean(confirmShift)}
        onClose={() => !submitting && setConfirmShift(null)}
        title="Xác nhận nhận ca trực mở"
        size="md"
      >
        {confirmShift && (() => {
          const colors = getShiftColors(confirmShift.shiftName);
          const duration = getShiftDurationHours(
            confirmShift.startTime,
            confirmShift.endTime
          );

          return (
            <div className="space-y-4 py-1 text-[14px]">
              <p className="text-slate-600 leading-normal">
                Bạn có chắc chắn muốn đăng ký nhận ca trực mở này không? Sau khi xác nhận, ca sẽ lập tức được thêm vào Lịch của tôi và sổ cái chấm công.
              </p>

              {/* Thẻ tóm tắt thông tin ca */}
              <div
                className="p-4 rounded-xl space-y-2.5 border border-slate-200"
                style={{
                  borderLeftWidth: "4px",
                  borderLeftColor: colors.border,
                  backgroundColor: colors.bg,
                }}
              >
                <div className="flex justify-between items-center text-[13.5px]">
                  <span className="text-slate-500">Mã ca trực:</span>
                  <span className="font-bold text-slate-900">{confirmShift.id}</span>
                </div>
                <div className="flex justify-between items-center text-[13.5px]">
                  <span className="text-slate-500">Ngày làm việc:</span>
                  <span className="font-semibold text-slate-900">
                    {dayLabel(confirmShift.date)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-[13.5px]">
                  <span className="text-slate-500">Ca & Giờ làm:</span>
                  <span className="font-semibold text-slate-900">
                    Ca {confirmShift.shiftName} ({confirmShift.startTime} – {confirmShift.endTime}) · {duration}h
                  </span>
                </div>
                <div className="flex justify-between items-center text-[13.5px]">
                  <span className="text-slate-500">Vai trò yêu cầu:</span>
                  <span className="font-semibold text-slate-900">
                    {confirmShift.role}
                  </span>
                </div>
                {confirmShift.note && (
                  <div className="flex justify-between items-start text-[13.5px]">
                    <span className="text-slate-500 shrink-0 mr-2">Ghi chú:</span>
                    <span className="font-normal text-slate-800 text-right">
                      {confirmShift.note}
                    </span>
                  </div>
                )}
                {confirmShift.bonus > 0 && (
                  <div className="flex justify-between items-center text-emerald-700 font-bold pt-2 border-t border-slate-200/80 text-[14px]">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-emerald-600" />
                      Tiền thưởng khuyến khích:
                    </span>
                    <span className="tabular-nums">
                      +{confirmShift.bonus.toLocaleString("vi-VN")} đ
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <Button
                  variant="outline"
                  size="md"
                  onClick={() => setConfirmShift(null)}
                  disabled={submitting}
                >
                  Hủy bỏ
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleConfirmClaim}
                  loading={submitting}
                  disabled={submitting}
                  icon={<Check className="w-4 h-4" />}
                >
                  Xác nhận nhận ca
                </Button>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
