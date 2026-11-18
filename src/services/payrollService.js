import httpClient from "./httpClient.js";

export const PAYROLL_COLUMNS = [
  { key: "name", label: "Nhân viên", width: 26 },
  { key: "employeeId", label: "Mã NV", width: 10 },
  { key: "contract", label: "Loại hợp đồng", width: 16 },
  { key: "actualHours", label: "Tổng giờ thực tế", align: "right", format: "hours", width: 18 },
  { key: "holidayHours", label: "Giờ ngày lễ", align: "right", format: "hours", width: 14 },
  { key: "basePay", label: "Lương theo kỳ", align: "right", format: "money", width: 18 },
  { key: "total", label: "Tổng lương", align: "right", format: "money", width: 18 },
];

const listeners = new Set();
const unwrap = (response) => response.data?.data ?? response.data;

export function subscribePayroll(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notifyPayrollChange() {
  listeners.forEach((callback) => callback());
}

export function computeTotals(rows = []) {
  return {
    actualHours: Math.round(rows.reduce((sum, row) => sum + Number(row.actualHours || 0), 0) * 100) / 100,
    holidayHours: 0,
    basePay: rows.reduce((sum, row) => sum + Number(row.basePay || 0), 0),
    openShiftBonus: 0,
    total: rows.reduce((sum, row) => sum + Number(row.total || 0), 0),
    payrollCost: rows.reduce((sum, row) => sum + Number(row.total || 0), 0),
    employeeCount: rows.length,
    shiftCount: rows.reduce((sum, row) => sum + Number(row.shiftCount || 0), 0),
  };
}

export async function getPayrollSummary({ from, to, label } = {}) {
  const response = await httpClient.get("/manager/payroll", { params: { from, to } });
  const result = unwrap(response);
  return {
    ...result,
    periodLabel: label || `${result.from} – ${result.to}`,
  };
}

export async function getEmployeePayslip(employeeId, { from, to, label } = {}) {
  const numericId = String(employeeId).replace(/\D/g, "");
  const response = await httpClient.get(`/manager/payroll/${numericId}`, { params: { from, to } });
  const result = unwrap(response);
  return { ...result, periodLabel: label || result.periodLabel };
}

async function updatePeriodStatus(action, period) {
  const response = await httpClient.post(`/manager/payroll/${action}`, {
    from: period.from,
    to: period.to,
  });
  notifyPayrollChange();
  return unwrap(response);
}

export const lockPayrollPeriod = (period) => updatePeriodStatus("lock", period);
export const unlockPayrollPeriod = (period) => updatePeriodStatus("unlock", period);
export const lockPayroll = lockPayrollPeriod;
export const unlockPayroll = unlockPayrollPeriod;

export default {
  PAYROLL_COLUMNS,
  computeTotals,
  subscribePayroll,
  getPayrollSummary,
  getEmployeePayslip,
  lockPayrollPeriod,
  unlockPayrollPeriod,
  lockPayroll,
  unlockPayroll,
};
