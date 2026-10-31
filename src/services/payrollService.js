import httpClient from "./httpClient.js";
import { workHoursMock, payrollMock, db } from "./adapters/index.js";
import { toVN, getNow, startOfDay, toISO } from "../utils/dateUtils.js";

const listShifts = (...args) => (workHoursMock?.listShifts ? workHoursMock.listShifts(...args) : []);
const resolvePeriod = (...args) => (workHoursMock?.resolvePeriod ? workHoursMock.resolvePeriod(...args) : {});

const computePayroll = (...args) => (payrollMock?.computePayroll ? payrollMock.computePayroll(...args) : []);
const computeTotals = (...args) => (payrollMock?.computeTotals ? payrollMock.computeTotals(...args) : {});
const computeEmployeeDetail = (...args) => (payrollMock?.computeEmployeeDetail ? payrollMock.computeEmployeeDetail(...args) : null);

// Đơn giá lương giờ: giữ nguyên tên hàm cũ, logic lưu nằm ở mockAdapter
export const getSavedWageRates = (...args) => (payrollMock?.getSavedWageRates ? payrollMock.getSavedWageRates(...args) : {});
export const saveWageRates = (...args) => (payrollMock?.saveWageRates ? payrollMock.saveWageRates(...args) : undefined);
export { computeTotals };
export const PAYROLL_COLUMNS = payrollMock?.PAYROLL_COLUMNS || [];

export const getPayrollLocks = (...args) => (db?.getPayrollLocks ? db.getPayrollLocks(...args) : []);
export const isPeriodLocked = (...args) => (db?.isPeriodLocked ? db.isPeriodLocked(...args) : false);

export const subscribePayroll = (listener) => {
  if (db?.subscribe) return db.subscribe(listener);
  return () => {};
};

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

export const lockPayrollPeriod = async (periodKey) => {
  if (USE_MOCK && db?.lockPayrollPeriod) return db.lockPayrollPeriod(periodKey);
  const res = await httpClient.post("/payroll/lock", { periodKey });
  return res.data;
};

export const unlockPayrollPeriod = async (periodKey) => {
  if (USE_MOCK && db?.unlockPayrollPeriod) return db.unlockPayrollPeriod(periodKey);
  const res = await httpClient.post("/payroll/unlock", { periodKey });
  return res.data;
};

export const lockPayroll = lockPayrollPeriod;
export const unlockPayroll = unlockPayrollPeriod;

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
    if (periodKey && !isLocked && db?.getPeriodRange) {
      const newRange = db.getPeriodRange(periodKey);
      if (newRange?.start && newRange?.end) {
        for (const lockedKey of locks) {
          const lockedRange = db.getPeriodRange(lockedKey);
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
