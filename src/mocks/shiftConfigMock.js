/**
 * File: src/mocks/shiftConfigMock.js
 * Cấu hình ca làm việc mẫu (Static Mock Data)
 */

export const mockShiftConfigs = [
  {
    id: "shift_1",
    name: "Sáng",
    start: "06:00",
    end: "12:00",
    night: false,
    multiplier: 1.0,
    minStaff: 2,
    maxStaff: 4,
  },
  {
    id: "shift_2",
    name: "Chiều",
    start: "12:00",
    end: "17:00",
    night: false,
    multiplier: 1.0,
    minStaff: 2,
    maxStaff: 4,
  },
  {
    id: "shift_3",
    name: "Tối",
    start: "17:00",
    end: "22:00",
    night: true,
    multiplier: 1.2,
    minStaff: 2,
    maxStaff: 5,
  },
];

export const mockGeneralConfig = {
  maxHoursPerWeek: 48,
  minRestHoursBetweenShifts: 12,
  allowOvertime: true,
};

export function getSavedShiftConfig() {
  return {
    shifts: JSON.parse(JSON.stringify(mockShiftConfigs)),
    general: { ...mockGeneralConfig },
  };
}

export function saveShiftConfigData(data) {
  // BACKEND: Lưu cấu hình ca vào bảng shift_configs
  return { success: true, data };
}

export default {
  mockShiftConfigs,
  mockGeneralConfig,
  getSavedShiftConfig,
  saveShiftConfigData,
};