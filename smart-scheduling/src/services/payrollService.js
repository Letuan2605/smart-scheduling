// =============================================================================
// File: src/services/payrollService.js
// Tầng: Dịch Vụ Tính Lương (US27, US28)
// =============================================================================

import {
  computeTotals as mockComputeTotals,
  getSavedWageRates as mockGetSavedWageRates,
  saveWageRates as mockSaveWageRates,
  PAYROLL_COLUMNS,
  getPayrollLocks as mockGetPayrollLocks,
  isPeriodLocked as mockIsPeriodLocked,
  lockPayrollPeriod as mockLockPayrollPeriod,
  unlockPayrollPeriod as mockUnlockPayrollPeriod,
} from "../mocks/payrollMock.js";
import { resolvePeriod } from "../mocks/workHoursMock.js";
import httpClient from "./httpClient.js";

export const getSavedWageRates = () => mockGetSavedWageRates();

export const saveWageRates = (rates) => {
  // BACKEND: Cập nhật bảng đơn giá lương giờ theo vị trí trong bảng wage_rates
  return mockSaveWageRates(rates);
};

export const computeTotals = mockComputeTotals;
export { PAYROLL_COLUMNS };

export const getPayrollLocks = () => mockGetPayrollLocks();
export const isPeriodLocked = (periodKey) => mockIsPeriodLocked(periodKey);

export const subscribePayroll = () => () => {};

function periodKeyToRange(periodKey) {
  if (/^\d{4}-\d{2}$/.test(periodKey || "")) {
    const [y, m] = periodKey.split("-").map(Number);
    const last = new Date(y, m, 0).getDate();
    return { from: `${periodKey}-01`, to: `${periodKey}-${String(last).padStart(2, "0")}` };
  }
  const [from, to] = String(periodKey || "").split("_");
  return from && to ? { from, to } : null;
}

export const lockPayrollPeriod = async (periodKey) => {
  // Chốt kỳ lương: khoá kỳ ở phía giao diện + backend thông báo & gửi email phiếu lương cho nhân viên
  const result = mockLockPayrollPeriod(periodKey);
  const range = periodKeyToRange(periodKey);
  if (range) {
    try {
      await httpClient.post("/payroll/notify", range);
    } catch {
      /* Không chặn việc chốt kỳ nếu gửi thông báo lỗi */
    }
  }
  return result;
};

export const unlockPayrollPeriod = async (periodKey) => {
  // BACKEND: Mở khóa kỳ lương (chỉ Quản lý cấp cao), ghi log lý do mở khóa vào audit log
  return mockUnlockPayrollPeriod(periodKey);
};

export const lockPayroll = lockPayrollPeriod;
export const unlockPayroll = unlockPayrollPeriod;

export async function getPayrollSummary({ period = "month", from = "", to = "", label, periodType, monthKey } = {}) {
  const range = resolvePeriod({ period, from, to });
  const targetFrom = from || range.from;
  const targetTo = to || range.to;

  let periodKey;
  if (periodType === "month" || (period === "month" && !from)) {
    periodKey = monthKey || (targetFrom ? targetFrom.slice(0, 7) : "");
  } else {
    periodKey = `${targetFrom}_${targetTo}`;
  }

  const isLocked = Boolean(periodKey && getPayrollLocks().includes(periodKey));

  // Backend tính lương từ các ca đã kết thúc (số giờ x lương giờ x hệ số ca + thưởng ca trực mở)
  const res = await httpClient.get("/payroll", { params: { from: targetFrom, to: targetTo } });
  const rows = res.data?.rows || [];
  const totals = rows.length ? res.data.totals : mockComputeTotals([]);

  return {
    periodKey,
    periodLabel: label ?? range.label,
    from: targetFrom,
    to: targetTo,
    rows,
    totals,
    isLocked,
    isEnded: rows.length > 0,
    overlapError: "",
    issues: { missingCheckout: 0, missingShifts: [] },
  };
}

export async function getEmployeePayslip(employeeId, { period = "month", from = "", to = "", label } = {}) {
  const range = resolvePeriod({ period, from, to });
  const targetFrom = from || range.from;
  const targetTo = to || range.to;
  const rawId = String(employeeId).replace(/\D/g, "");
  const res = await httpClient.get(`/payroll/${rawId}`, { params: { from: targetFrom, to: targetTo } });
  const d = res.data;
  return {
    employee: d.employee,
    periodLabel: label ?? range.label,
    from: targetFrom,
    to: targetTo,
    shifts: d.shifts,
    bonuses: d.bonuses,
    totalHours: d.totalHours,
    totalSalary: d.totalSalary,
    openShiftBonus: d.openShiftBonus,
    netPay: d.netPay,
  };
}

export default {
  getSavedWageRates,
  saveWageRates,
  computeTotals,
  PAYROLL_COLUMNS,
  getPayrollLocks,
  isPeriodLocked,
  subscribePayroll,
  lockPayrollPeriod,
  unlockPayrollPeriod,
  lockPayroll,
  unlockPayroll,
  getPayrollSummary,
  getEmployeePayslip,
};
