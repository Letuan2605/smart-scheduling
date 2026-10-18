import httpClient from "./httpClient";
import { getMockAvailability, saveMockAvailability } from "../mocks/availability";

// FR04 - đăng ký rảnh/bận hằng tuần
// TODO: kiểm tra lại đường dẫn API với Backend (Laravel)
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const getMyAvailability = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockAvailability(params))
    : httpClient.get("/availability", { params }).then((r) => r.data);

export const saveMyAvailability = (data) =>
  USE_MOCK
    ? Promise.resolve(saveMockAvailability(data))
    : httpClient.put("/availability", data).then((r) => r.data);
