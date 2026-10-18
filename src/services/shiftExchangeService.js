import httpClient from "./httpClient";
import {
  createMockExchangeRequest,
  getMockExchangeCandidates,
  getMockExchangeRequests,
  updateMockExchangeRequest,
} from "../mocks/shiftExchange";

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false";

export const getExchangeRequests = (params) =>
  USE_MOCK
    ? Promise.resolve(getMockExchangeRequests(params))
    : httpClient.get("/shift-exchange", { params }).then((response) => response.data);

export const getExchangeCandidates = (shift) =>
  USE_MOCK
    ? Promise.resolve(getMockExchangeCandidates(shift))
    : httpClient.get("/shift-exchange/candidates", { params: { shift_id: shift.id } }).then((response) => response.data);

export const sendExchangeRequest = (data) =>
  USE_MOCK
    ? Promise.resolve(createMockExchangeRequest(data))
    : httpClient.post("/shift-exchange", data).then((response) => response.data);

export const respondExchange = (id, data) =>
  USE_MOCK
    ? Promise.resolve(updateMockExchangeRequest(id, data))
    : httpClient.patch(`/shift-exchange/${id}`, data).then((response) => response.data);

export const cancelExchangeRequest = (id) => respondExchange(id, { action: "cancel" });
