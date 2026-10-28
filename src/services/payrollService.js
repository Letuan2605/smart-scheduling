import httpClient from "./httpClient.js";
import { listShifts, resolvePeriod } from "../mocks/workHoursMock.js";
import { computePayroll, computeTotals, computeEmployeeDetail } from "../mocks/payrollMock.js";
import {
  lockPayrollPeriod as dbLockPayrollPeriod,
  unlockPayrollPeriod as dbUnlockPayrollPeriod,
  isPeriodLocked,
  getPayrollLocks,
  getPeriodRange,
  toVN,
  getNow,
  startOfDay,
  toISO,
  subscribe as dbSubscribe,
} from "../mocks/db.js";

// Đơn giá lương giờ: giữ nguyên tên hàm cũ, logic lưu nằm ở mocks/payroll.js (dùng chung với Dashboard/Báo cáo)
export { getSavedWageRates, saveWageRates, computeTotals, PAYROLL_COLUMNS } from "../mocks/payrollMock.js";
export { getPayrollLocks, isPeriodLocked };

export const subscribePayroll = (listener) => dbSubscribe(listener);

export const lockPayrollPeriod = async (periodKey) => {
  if (USE_MOCK) return dbLockPayrollPeriod(periodKey);
  const res = await httpClient.post("/payroll/lock", { periodKey });
  return res.data;
};

export const unlockPayrollPeriod = async (periodKey) => {
  if (USE_MOCK) return dbUnlockPayrollPeriod(periodKey);
  const res = await httpClient.post("/payroll/unlock", { periodKey });
  return res.data;
};

export const lockPayroll = lockPayrollPeriod;
export const unlockPayroll = unlockPayrollPeriod;

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

// US27 - Tổng hợp bảng lương theo kỳ
// Trả về: { periodKey, periodLabel, from, to, rows, totals, isLocked, issues: { missingCheckout, missingShifts } }
export async function getPayrollSummary({ period = "month", from = "", to = "", label, periodType, monthKey } = {}) {
  if (USE_MOCK) {
    await delay(100);
    const range = resolvePeriod({ period, from, to });
    const shifts = listShifts({ period, from, to });

    let periodKey;
    if (periodType === "month" || (period === "month" && !from)) {
      periodKey = monthKey || (range.from ? range.from.slice(0, 7) : "");
    } else if (range.from && range.to) {
      periodKey = `${range.from}_${range.to}`;
    } else {
      periodKey = range.from && range.to ? `${range.from}_${range.to}` : "";
    }

    const locks = getPayrollLocks();
    const monthKeyDerived = range.from ? range.from.slice(0, 7) : "";
    const isDirectLocked = Boolean(periodKey && locks.includes(periodKey));
    const isMonthLocked = Boolean(monthKeyDerived && locks.includes(monthKeyDerived));
    const isLocked = isDirectLocked || isMonthLocked;

    const activePeriodKey = isDirectLocked
      ? periodKey
      : (isMonthLocked ? monthKeyDerived : periodKey);

    const rows = computePayroll(shifts, isLocked ? activePeriodKey : null);
    const missingShifts = shifts
      .filter((s) => s.status === "Missing-Checkout")
      .map((s) => ({ id: s.id, employeeId: s.employeeId, iso: s.iso, shiftName: s.shiftName }));

    const todayIso = toISO(startOfDay(getNow()));
    const isEnded = Boolean(range.to && todayIso > range.to);

    let overlapError = "";
    if (periodKey && !isLocked) {
      const newRange = getPeriodRange(periodKey);
      if (newRange?.start && newRange?.end) {
        for (const lockedKey of locks) {
          const lockedRange = getPeriodRange(lockedKey);
          if (lockedRange?.start && lockedRange?.end) {
            const hasOverlap = newRange.start <= lockedRange.end && newRange.end >= lockedRange.start;
            if (hasOverlap) {
              overlapError = `Kỳ lương "${periodKey}" bị chồng lấn ngày với kỳ đã chốt trước đó "${lockedKey}" (từ ${toVN(lockedRange.start)} đến ${toVN(lockedRange.end)}), không thể chốt sổ.`;
              break;
            }
          }
        }
      }
    }

    return {
      periodKey: activePeriodKey || periodKey || monthKey,
      periodLabel: label ?? range.label,
      from: range.from,
      to: range.to,
      rows,
      totals: computeTotals(rows),
      isLocked,
      isEnded,
      overlapError,
      issues: {
        missingCheckout: missingShifts.length,
        missingShifts,
      },
    };
  }
  const res = await httpClient.get("/payroll", { params: { period, from, to } });
  return res.data;
}

// Chi tiết phiếu lương của từng nhân viên (US24): từng ca + từng khoản thưởng Open Shift
export async function getEmployeePayslip(employeeId, { period = "month", from = "", to = "", label } = {}) {
  if (USE_MOCK) {
    await delay(100);
    const range = resolvePeriod({ period, from, to });
    const d = computeEmployeeDetail(listShifts({ period, from, to, employeeId }), employeeId);
    if (!d) throw new Error("Không tìm thấy nhân viên.");
    return {
      employee: d.employee,
      periodLabel: label ?? range.label,
      from: range.from,
      to: range.to,
      shifts: d.shifts,
      bonuses: d.bonuses,
      totalHours: d.summary?.actualHours ?? 0,
      totalSalary: d.shifts.reduce((a, s) => a + s.totalPay, 0),
      openShiftBonus: d.summary?.openShiftBonus ?? 0,
      netPay: d.summary?.total ?? 0,
    };
  }
  const res = await httpClient.get(`/payroll/employee/${employeeId}`, { params: { period, from, to } });
  return res.data;
}