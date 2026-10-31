// =============================================================================
// File: src/services/shiftConfigService.js
// Tầng: Dịch Vụ Cấu Hình Ca (Shift Config Service)
// =============================================================================

import {
  getSavedShiftConfig as mockGetSavedShiftConfig,
  saveShiftConfigData as mockSaveShiftConfigData,
} from "../mocks/shiftConfigMock.js";

// Ca mẫu + ràng buộc lập lịch
export const getShiftConfig = async () => {
  return mockGetSavedShiftConfig();
};

export const saveShiftConfig = async (data) => {
  // BACKEND: Lưu cấu hình ca làm việc mẫu và các ràng buộc xếp lịch vào bảng shift_configs
  mockSaveShiftConfigData(data);
  return data;
};

export default {
  getShiftConfig,
  saveShiftConfig,
};
