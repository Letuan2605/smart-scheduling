import httpClient from "./httpClient";
import { shiftConfigMock } from "./adapters/index.js";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// Ca mẫu + ràng buộc lập lịch
export const getShiftConfig = (params) =>
  USE_MOCK
    ? Promise.resolve(shiftConfigMock?.getSavedShiftConfig ? shiftConfigMock.getSavedShiftConfig() : null)
    : httpClient.get("/shift-config", { params }).then((r) => r.data);

export const saveShiftConfig = (data) => {
  if (!USE_MOCK) return httpClient.put("/shift-config", data).then((r) => r.data);
  if (shiftConfigMock?.saveShiftConfigData) {
    shiftConfigMock.saveShiftConfigData(data);
  }
  return Promise.resolve(data);
};
