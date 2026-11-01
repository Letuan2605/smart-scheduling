/**
 * File: src/lib/dateUtils.js
 * Tầng: Thư viện (Lib) - Các hàm xử lý ngày tháng thuần
 */

export const pad = (n) => String(n).padStart(2, "0");

export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function mondayOf(date = new Date()) {
  const d = startOfDay(date);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function toISO(date) {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatDateVN(isoString) {
  if (!isoString || typeof isoString !== "string") return "";
  const parts = isoString.split("-");
  if (parts.length !== 3) return isoString;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export const toVN = formatDateVN;

export const DEFAULT_DEMO_NOW = "2026-10-31T11:50:00";
const STORAGE_KEY_DEMO_NOW = "smart_scheduling_demo_now";
let inMemoryDemoNow = null;

export function getNow() {
  if (inMemoryDemoNow) {
    return new Date(inMemoryDemoNow);
  }
  if (typeof localStorage !== "undefined") {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DEMO_NOW);
      if (saved) return new Date(saved);
    } catch {
      /* ignore */
    }
  }
  return new Date(DEFAULT_DEMO_NOW);
}

export function setDemoNow(isoOrDate) {
  const d = new Date(isoOrDate);
  inMemoryDemoNow = d;
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(STORAGE_KEY_DEMO_NOW, d.toISOString());
    } catch {
      /* ignore */
    }
  }
}

export function clearDemoNow() {
  inMemoryDemoNow = null;
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.removeItem(STORAGE_KEY_DEMO_NOW);
    } catch {
      /* ignore */
    }
  }
}

export default {
  pad,
  startOfDay,
  mondayOf,
  addDays,
  toISO,
  formatDateVN,
  toVN,
  getNow,
  setDemoNow,
  clearDemoNow,
};

