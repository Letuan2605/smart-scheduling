import httpClient from "./httpClient";
import { getMockMyProfile, updateMockMyProfile } from "../mocks/profile";

// FR03 - hồ sơ nhân viên, Role_Tag, khóa tài khoản
// TODO: kiểm tra lại đường dẫn API với Backend (Laravel)
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const getEmployees = (params) => httpClient.get("/employees", { params }).then((r) => r.data);
export const createEmployee = (data) => httpClient.post("/employees", data).then((r) => r.data);
export const updateEmployee = (id, data) => httpClient.put(`/employees/${id}`, data).then((r) => r.data);
export const lockEmployee = (id, data) => httpClient.patch(`/employees/${id}/lock`, data).then((r) => r.data);
export const getMyProfile = (user) =>
  USE_MOCK
    ? Promise.resolve(getMockMyProfile(user))
    : httpClient.get("/me").then((r) => r.data);

export const updateMyProfile = (data, user) => {
  if (USE_MOCK) return updateMockMyProfile(user, data);

  const formData = new FormData();
  formData.append("phone", data.phone);
  formData.append("address", data.address);
  if (data.avatar) formData.append("avatar", data.avatar);

  // Laravel parses multipart POST bodies reliably; _method keeps the API update semantics.
  formData.append("_method", "PUT");
  return httpClient.post("/me", formData).then((r) => r.data);
};
