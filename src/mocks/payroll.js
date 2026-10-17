// Dữ liệu cho lương (US23) - dùng chung cho Bảng lương, Báo cáo (US25) và Dashboard (US24)
// để "Tổng chi phí lương" ở mọi nơi luôn bằng nhau.
//
// Công thức (US23): Tổng lương = Σ(giờ làm của ca × lương giờ × hệ số ca) + Σ thưởng Open Shift
//  - Giờ làm = giờ thực tế đã đối soát (có áp dụng điều chỉnh của Manager theo US22).
//    Absent / Missing-Checkout chưa điều chỉnh có actualMin = 0 nên tự được tính 0 giờ.
//  - Tiền được làm tròn THEO TỪNG CA rồi mới cộng lại, nên "chi tiết từng ca" cộng lên luôn bằng
//    đúng dòng tổng hợp (khớp 100%, không lệch 1 đồng do làm tròn).
import { mockEmployees, toVN, fmtMin } from "./workHours";
import { employeeRoster } from "./scheduleMockData";

// Lương theo giờ (VND) - lấy từ hồ sơ nhân viên (scheduleMockData / EmployeeListPage)
export const HOURLY_WAGE = employeeRoster.reduce((acc, emp) => {
  acc[emp.id] = emp.hourlyWage ?? 28000;
  return acc;
}, { NV001: 35000, NV002: 30000, NV003: 28000, NV004: 30000, NV005: 28000 });

export const CONTRACT = {
  NV001: "Full-time",
  NV002: "Full-time",
  NV003: "Part-time",
  NV004: "Part-time",
  NV005: "Part-time",
};

// Đơn giá lương giờ do Manager chỉnh trong form hồ sơ nhân viên được lưu localStorage (nếu có)
// Đồng thời hỗ trợ lưu mức lương theo kỳ để các kỳ đã qua không bị thay đổi khi đổi lương sau này.
const WAGE_STORAGE_KEY = "SMART_SCHEDULING_WAGE_RATES_V1";
const PERIOD_WAGES_KEY = "SMART_SCHEDULING_PERIOD_WAGES_V1";

export function getSavedWageRates(periodKey) {
  try {
    if (periodKey) {
      const periodRaw = localStorage.getItem(PERIOD_WAGES_KEY);
      if (periodRaw) {
        const periodMap = JSON.parse(periodRaw);
        if (periodMap[periodKey]) return { ...HOURLY_WAGE, ...periodMap[periodKey] };
      }
    }
    const raw = localStorage.getItem(WAGE_STORAGE_KEY);
    return raw ? { ...HOURLY_WAGE, ...JSON.parse(raw) } : { ...HOURLY_WAGE };
  } catch {
    return { ...HOURLY_WAGE };
  }
}

export function saveWageRates(rates, periodKey) {
  try {
    localStorage.setItem(WAGE_STORAGE_KEY, JSON.stringify(rates));
    if (periodKey) {
      const periodMap = JSON.parse(localStorage.getItem(PERIOD_WAGES_KEY) || "{}");
      periodMap[periodKey] = rates;
      localStorage.setItem(PERIOD_WAGES_KEY, JSON.stringify(periodMap));
    }
  } catch (e) {
    console.error("Lỗi lưu đơn giá lương:", e);
  }
}

const hoursOf = (min) => Math.round(min / 6) / 10; // phút -> giờ, 1 số lẻ (giống workHours.js)

// Mock thưởng Open Shift: một số ca (xác định theo id nên luôn cố định giữa các lần tải) được coi là
// ca nhận từ Open Shift. Ca vắng / thiếu giờ ra chưa điều chỉnh thì không có thưởng.
// Khi có Backend: thay bằng danh sách thưởng thật từ bảng open_shift_claims.
const BONUS_AMOUNTS = [30000, 50000, 70000];
function openShiftBonusOf(s) {
  if (s.absent || s.missing) return 0;
  let seed = 0;
  for (const ch of s.id) seed = (seed * 31 + ch.charCodeAt(0)) % 1000003;
  return seed % 9 === 0 ? BONUS_AMOUNTS[seed % 3] : 0;
}

// Tiền của một ca
function shiftPay(s, wage) {
  const hours = s.actualMin / 60;
  const base = Math.round(hours * wage);
  const amount = Math.round(hours * wage * s.coefficient);
  return { base, amount, surcharge: amount - base, bonus: openShiftBonusOf(s) };
}

// shifts: danh sách ca (từ listShifts). Trả về một dòng cho mỗi nhân viên có ca trong kỳ.
export function computePayroll(shifts, wages = getSavedWageRates()) {
  return mockEmployees
    .map((e) => {
      const list = shifts.filter((s) => s.employeeId === e.id);
      const wage = wages[e.id] ?? HOURLY_WAGE[e.id] ?? 0;
      let actualHoursSum = 0, nightHoursSum = 0, holidayHoursSum = 0, nightHolidayHoursSum = 0;
      let basePay = 0, surcharge = 0, openShiftBonus = 0, openShiftCount = 0;
      for (const s of list) {
        const p = shiftPay(s, wage);
        const sHours = hoursOf(s.actualMin);
        actualHoursSum += sHours;
        if (s.isNight) nightHoursSum += sHours;
        if (s.isHoliday) holidayHoursSum += sHours;
        if (s.isNight && s.isHoliday) nightHolidayHoursSum += sHours;
        basePay += p.base;
        surcharge += p.surcharge;
        if (p.bonus > 0) {
          openShiftBonus += p.bonus;
          openShiftCount += 1;
        }
      }
      return {
        employeeId: e.id,
        name: e.name,
        roleTag: e.roleTag,
        contract: CONTRACT[e.id] ?? "",
        hourlyWage: wage,
        shiftCount: list.length,
        actualHours: Math.round(actualHoursSum * 10) / 10,
        nightHours: Math.round(nightHoursSum * 10) / 10,
        holidayHours: Math.round(holidayHoursSum * 10) / 10,
        nightHolidayHours: Math.round(nightHolidayHoursSum * 10) / 10, // ca vừa đêm vừa lễ
        basePay,
        surcharge, // phần tăng theo hệ số ca
        openShiftBonus,
        openShiftCount,
        total: basePay + surcharge + openShiftBonus,
      };
    })
    .filter((r) => r.shiftCount > 0);
}

// Dòng tổng cộng - tính từ chính các dòng đang hiển thị (đã lọc) để luôn khớp với bảng / file Excel
export function computeTotals(rows) {
  const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
  const h = (k) => Math.round(sum(k) * 10) / 10;
  return {
    employeeCount: rows.length,
    shiftCount: sum("shiftCount"),
    actualHours: h("actualHours"),
    nightHours: h("nightHours"),
    holidayHours: h("holidayHours"),
    nightHolidayHours: h("nightHolidayHours"),
    basePay: sum("basePay"),
    surcharge: sum("surcharge"),
    openShiftBonus: sum("openShiftBonus"),
    total: sum("total"),
  };
}

// Số ca chưa có giờ ra (chưa được tính giờ làm) - dùng để cảnh báo Manager sang màn Chấm công để điều chỉnh
export function countMissingCheckout(shifts) {
  return shifts.filter((s) => s.status === "Missing-Checkout").length;
}

// Chi tiết lương của một nhân viên: từng ca + từng khoản thưởng Open Shift
export function computeEmployeeDetail(shifts, employeeId, wages = getSavedWageRates()) {
  const emp = mockEmployees.find((e) => e.id === employeeId);
  if (!emp) return null;
  const wage = wages[emp.id] ?? HOURLY_WAGE[emp.id] ?? 0;
  const list = shifts
    .filter((s) => s.employeeId === emp.id)
    .sort((a, b) => (a.iso < b.iso ? -1 : a.iso > b.iso ? 1 : 0));

  const shiftRows = list.map((s) => {
    const p = shiftPay(s, wage);
    return {
      id: s.id,
      date: toVN(s.iso),
      shiftName: s.shiftName,
      scheduled: s.scheduledText,
      checkIn: s.checkInMin != null ? fmtMin(s.checkInMin) : "—",
      checkOut: s.checkOutMin != null ? fmtMin(s.checkOutMin) : "—",
      isNight: s.isNight,
      isHoliday: s.isHoliday,
      status: s.status,
      adjusted: s.adjusted,
      hours: hoursOf(s.actualMin), // giờ tính lương
      coefficient: s.coefficient,
      basePay: p.base, // chưa nhân hệ số
      totalPay: p.amount, // thành tiền = giờ × lương giờ × hệ số
    };
  });
  const bonusRows = list
    .map((s) => ({ s, bonus: openShiftBonusOf(s) }))
    .filter((x) => x.bonus > 0)
    .map(({ s, bonus }) => ({ id: s.id, date: toVN(s.iso), shiftName: s.shiftName, amount: bonus }));

  const row = computePayroll(list, wages)[0] ?? null;
  return {
    employee: { id: emp.id, name: emp.name, roleTag: emp.roleTag, contract: CONTRACT[emp.id] ?? "", hourlyWage: wage },
    summary: row,
    shifts: shiftRows,
    bonuses: bonusRows,
  };
}

// Tổng chi phí lương của một danh sách ca (đã gồm hệ số ca + thưởng Open Shift).
// Dashboard / Báo cáo nên gọi hàm này để con số luôn bằng Bảng lương. Tiền được làm tròn theo từng ca
// nên tổng của các nhóm (theo ngày, theo tuần...) cộng lại luôn đúng bằng tổng cả kỳ.
export const payrollTotal = (shifts) => computePayroll(shifts).reduce((a, r) => a + r.total, 0);

// Các cột của bảng lương - DÙNG CHUNG cho trang Bảng lương (xuất Excel) và Báo cáo (US25)
// để hai nơi luôn có cùng tiêu đề cột, cùng thứ tự, cùng định dạng tiền.
export const PAYROLL_COLUMNS = [
  { key: "name", label: "Nhân viên", width: 26 },
  { key: "employeeId", label: "Mã NV", width: 10 },
  { key: "contract", label: "Loại hợp đồng", width: 16 },
  { key: "actualHours", label: "Tổng giờ thực tế", align: "right", format: "hours", width: 18 },
  { key: "nightHours", label: "Giờ ca đêm", align: "right", format: "hours", width: 14 },
  { key: "holidayHours", label: "Giờ ngày lễ", align: "right", format: "hours", width: 14 },
  { key: "basePay", label: "Lương cơ bản", align: "right", format: "money", width: 18 },
  { key: "surcharge", label: "Phần tăng theo hệ số", align: "right", format: "money", width: 22 },
  { key: "openShiftBonus", label: "Thưởng Open Shift", align: "right", format: "money", width: 20 },
  { key: "total", label: "Tổng lương", align: "right", format: "money", width: 18 },
];