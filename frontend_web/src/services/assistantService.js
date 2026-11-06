// =============================================================================
// File: src/services/assistantService.js
// US31 - Dịch vụ Trợ lý AI hội thoại (Manager)
// =============================================================================

import httpClient from "./httpClient.js";

export const IS_MOCK = false;
export const TIMEOUT_MS = 70000;

export const ROUTES = {
  dashboard: "/manager/dashboard",
  schedule: "/manager/schedule",
  openShifts: "/manager/open-shifts",
  leave: "/manager/leave",
  attendance: "/manager/attendance",
  hours: "/manager/work-hours",
  payroll: "/manager/payroll",
  reports: "/manager/reports",
};

export class AssistantError extends Error {
  constructor(code) {
    super(code);
    this.code = code;
  }
}

const blockText = (b) =>
  b.type === "text" ? b.text
  : b.type === "list" ? b.items.join("; ")
  : b.type === "insight" ? `${b.title ?? "Nhận xét"}: ${b.text}`
  : b.type === "stats" || b.type === "bars" ? b.items.map((i) => `${i.label} ${i.display ?? i.value}`).join(", ")
  : "";
export const blocksToText = (blocks = []) => blocks.map(blockText).filter(Boolean).join(" ");

export async function askAssistant(question, history = []) {
  try {
    const response = await httpClient.post(
      "/assistant/chat",
      { question, history },
      { timeout: TIMEOUT_MS },
    );
    return response.data?.data ?? response.data;
  } catch (error) {
    if (error instanceof AssistantError) throw error;

    const status = error?.response?.status;
    const code = error?.code === "ECONNABORTED"
      ? "timeout"
      : status === 429
        ? "rate_limit"
        : "unavailable";
    throw new AssistantError(code);
  }
}

export default {
  IS_MOCK,
  ROUTES,
  AssistantError,
  blocksToText,
  askAssistant,
};