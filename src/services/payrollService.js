import httpClient from "./httpClient";
import { listShifts, resolvePeriod } from "../mocks/workHours";
import { computePayroll, computeTotals, computeEmployeeDetail } from "../mocks/payroll";

// Đơn giá lương giờ: giữ nguyên tên hàm cũ, logic lưu nằm ở mocks/payroll.js (dùng chung với Dashboard/Báo cáo)
export { getSavedWageRates, saveWageRates } from "../mocks/payroll";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

// US23 - Tổng hợp bảng lương theo kỳ
// TODO: kiểm tra lại đường dẫn API và tên tham số với Backend (Laravel)
// Trả về: { periodLabel, from, to, rows, totals, issues: { missingCheckout, missingShifts } }
export async function getPayrollSummary({ period = "month", from = "", to = "", label } = {}) {
  if (USE_MOCK) {
    await delay();
    const range = resolvePeriod({ period, from, to });
    const shifts = listShifts({ period, from, to });
    const rows = computePayroll(shifts);
    const missingShifts = shifts
      .filter((s) => s.status === "Missing-Checkout")
      .map((s) => ({ id: s.id, employeeId: s.employeeId, iso: s.iso, shiftName: s.shiftName }));
    return {
      periodLabel: label ?? range.label,
      from: range.from,
      to: range.to,
      rows,
      totals: computeTotals(rows),
      issues: {
        missingCheckout: missingShifts.length,
        missingShifts,
      },
    };
  }
  const res = await httpClient.get("/payroll", { params: { period, from, to } });
  return res.data;
}

// Chi tiết phiếu lương của từng nhân viên (US23): từng ca + từng khoản thưởng Open Shift
// Trả về: { employee, periodLabel, from, to, shifts, bonuses, totalHours, totalSalary, openShiftBonus, netPay }
//   shifts: [{ id, date, shiftName, scheduled, checkIn, checkOut, hours, coefficient, isNight, isHoliday, status, adjusted, basePay, totalPay }]
//   bonuses: [{ id, date, shiftName, amount }]
export async function getEmployeePayslip(employeeId, { period = "month", from = "", to = "", label } = {}) {
  if (USE_MOCK) {
    await delay(150);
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