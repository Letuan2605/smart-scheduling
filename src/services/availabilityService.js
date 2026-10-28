/**
 * Tầng: Dịch vụ dữ liệu (Service / Availability)
 * Chức năng: Đọc và quản lý lịch rảnh đã đăng ký của nhân viên theo tuần (US08, US09)
 */
import httpClient from "./httpClient.js";
import { getWeeklyAvailability as dbGetWeeklyAvailability, isEmployeeAvailable, dbSubscribe } from "../mocks/db.js";
import { getMockAvailability, saveMockAvailability } from "../mocks/availability.js";

export { isEmployeeAvailable };

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// FR04 / US08 - Đăng ký rảnh/bận hằng tuần (Staff)
export const getMyAvailability = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockAvailability(params))
    : httpClient.get("/availability", { params }).then((r) => r.data);

export const saveMyAvailability = (data) =>
  USE_MOCK
    ? Promise.resolve(saveMockAvailability(data))
    : httpClient.put("/availability", data).then((r) => r.data);

/**
 * Lấy tổng hợp khả năng làm việc của toàn bộ nhân viên theo tuần cho Manager (US09)
 *
 * @param {string} [weekMondayIso] Ngày Thứ 2 của tuần (YYYY-MM-DD), mặc định tuần kế tiếp
 * @returns {object} Dữ liệu tổng hợp lịch rảnh, ca làm việc, nhân viên và số liệu thống kê
 */
export function getWeeklyStaffAvailability(weekMondayIso) {
  return dbGetWeeklyAvailability(weekMondayIso);
}

/**
 * Đăng ký nhận thông báo khi dữ liệu trong db.js thay đổi (pub/sub)
 *
 * @param {Function} listener Hàm callback được gọi khi có cập nhật
 * @returns {Function} Hàm hủy đăng ký
 */
export function subscribeAvailability(listener) {
  return dbSubscribe(listener);
}
