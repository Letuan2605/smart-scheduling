import httpClient from "./httpClient";
import { getMockNotifications } from "../mocks/notifications";

const USE_MOCK = import.meta.env?.VITE_USE_MOCK !== "false";

// Thông báo in-app
// TODO: kiểm tra lại đường dẫn API với Backend (Laravel)

export const getNotifications = (params, user) =>
  USE_MOCK
    ? Promise.resolve(getMockNotifications(user))
    : httpClient.get("/notifications", { params }).then((r) => r.data);
