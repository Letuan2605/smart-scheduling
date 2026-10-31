// =============================================================================
// File: src/services/adapters/index.js
// Tầng: Bộ Điều Hợp Dữ Liệu (Adapter Switcher)
// Nhiệm vụ: Tự động chọn adapter phù hợp theo biến môi trường:
// - VITE_USE_MOCK !== "false" -> mockAdapter (mặc định)
// - VITE_USE_MOCK === "false" -> httpAdapter (gọi REST API thật)
//
// Chú ý kiến trúc:
// - ĐÂY LÀ FILE DUY NHẤT trong src/ được phép import từ src/mocks/.
// - Sử dụng import() động có điều kiện để khi build production không kèm mock.
// =============================================================================

import httpAdapter from "./httpAdapter.js";
export * from "./errors.js";

const isMockEnv =
  typeof globalThis !== "undefined" && globalThis.process?.env?.VITE_USE_MOCK !== undefined
    ? globalThis.process.env.VITE_USE_MOCK !== "false"
    : import.meta.env?.VITE_USE_MOCK !== "false";

let mockAdapterInstance = null;
let mockModules = {};

if (import.meta.env ? import.meta.env.VITE_USE_MOCK !== "false" : isMockEnv) {
  const mod = await import("../../mocks/mockAdapter.js");
  mockAdapterInstance = mod.mockAdapter || mod.default;
  mockModules = mod;
}

export const mockAdapter = mockAdapterInstance;
export const activeAdapter = (import.meta.env ? import.meta.env.VITE_USE_MOCK !== "false" : isMockEnv)
  ? mockAdapterInstance
  : httpAdapter;
export { httpAdapter };

// Cung cấp các module mock cho các dịch vụ (services) khi ở chế độ mock
export const {
  db,
  attendanceMock,
  dashboardMock,
  leaveMock,
  openShiftMock,
  openShiftRulesMock,
  payrollMock,
  reportMock,
  scheduleMock,
  shiftConfigMock,
  shiftExchangeMock,
  workHoursMock,
  initialData,
  profileMock,
  notificationsMock,
  attendanceMocks,
} = mockModules;

export default activeAdapter;
