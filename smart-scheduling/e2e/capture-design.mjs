// Chụp toàn bộ màn hình của frontend ra PNG (dùng cho thiết kế/Figma).
// Chạy: node e2e/capture-design.mjs   (cần backend :8000 và frontend :5173 đang chạy)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const FE = "http://localhost:5173";
const OUT = path.resolve(process.env.DG_DIR || "../dg");
fs.mkdirSync(OUT, { recursive: true });

const MANAGER = { account: "qfqrqv1745@gmail.com", password: "Password@123" };
const STAFF = { account: "huy.ly@smartcafe.test", password: "Password@123" };

const PUBLIC = [
  ["00-landing", "/"],
  ["01-login", "/login"],
];
const MANAGER_PAGES = [
  ["02-manager-dashboard", "/manager/dashboard"],
  ["03-manager-shift-config", "/manager/shift-config"],
  ["04-manager-availability", "/manager/availability"],
  ["05-manager-schedule", "/manager/schedule"],
  ["06-manager-schedule-created", "/manager/schedule/created"],
  ["07-manager-shift-exchange", "/manager/shift-exchange"],
  ["08-manager-open-shifts", "/manager/open-shifts"],
  ["09-manager-employees", "/manager/employees"],
  ["10-manager-leave", "/manager/leave"],
  ["11-manager-attendance", "/manager/attendance"],
  ["12-manager-work-hours", "/manager/work-hours"],
  ["13-manager-payroll", "/manager/payroll"],
  ["14-manager-reports", "/manager/reports"],
  ["15-manager-assistant", "/manager/assistant"],
  ["16-manager-notifications", "/manager/notifications"],
];
const STAFF_PAGES = [
  ["20-staff-schedule", "/employees/schedule"],
  ["21-staff-availability", "/employees/availability"],
  ["22-staff-shift-exchange", "/employees/shift-exchange"],
  ["23-staff-open-shifts", "/employees/open-shifts"],
  ["24-staff-leave", "/employees/leave"],
  ["25-staff-attendance", "/employees/attendance"],
  ["26-staff-profile", "/employees/profile"],
  ["27-staff-notifications", "/employees/notifications"],
];

const browser = await chromium.launch();
const results = [];

const BASE_H = 900;
const MAX_H = 3600;

// Các trang app cuộn trong khung bên trong nên fullPage không đủ: đo phần cuộn và nới viewport
async function growViewport(page) {
  const extra = await page.evaluate(() => {
    let best = 0;
    for (const el of document.querySelectorAll("*")) {
      const cs = getComputedStyle(el);
      if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight - el.clientHeight > 20) {
        best = Math.max(best, el.scrollHeight - el.clientHeight);
      }
    }
    return best;
  });
  const h = Math.min(MAX_H, BASE_H + extra);
  await page.setViewportSize({ width: 1440, height: h });
  await page.waitForTimeout(600);
}

async function shot(page, name, { full = true } = {}) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1500);
  if (full) await growViewport(page);
  await page.screenshot({ path: path.join(OUT, `${name}.png`), fullPage: full });
  if (full) await page.setViewportSize({ width: 1440, height: BASE_H });
  results.push(name);
  console.log("ok", name);
}

async function login(page, who) {
  await page.goto(`${FE}/login`);
  await page.fill('input[name="account"]', who.account);
  await page.fill('input[name="password"]', who.password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(manager|employees)/, { timeout: 20000 });
}

async function visit(page, list) {
  for (const [name, url] of list) {
    try {
      await page.goto(`${FE}${url}`);
      await shot(page, name);
    } catch (e) {
      console.log("FAIL", name, e.message.split("\n")[0]);
    }
  }
  return page;
}

const viewport = { width: 1440, height: 900 };

// --- Công khai
{
  const ctx = await browser.newContext({ viewport });
  await visit(await ctx.newPage(), PUBLIC);
  await ctx.close();
}

// --- Manager (+ vài popup chính)
{
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  await login(p, MANAGER);
  p.setDefaultTimeout(8000);
  await visit(p, MANAGER_PAGES);

  // Popup: chuông thông báo
  try {
    await p.goto(`${FE}/manager/dashboard`);
    await p.waitForTimeout(1500);
    await p.locator('button:has(svg.lucide-bell)').first().click();
    await shot(p, "30-manager-popup-notification-bell", { full: false });
  } catch (e) { console.log("FAIL bell", e.message.split("\n")[0]); }

  // Popup: chi tiết phiếu lương
  try {
    await p.goto(`${FE}/manager/payroll`);
    await p.waitForTimeout(2500);
    await p.locator("tbody tr").first().click();
    await p.getByText("Lương từng ca").waitFor({ timeout: 10000 });
    await shot(p, "31-manager-popup-payroll-detail", { full: false });
  } catch (e) { console.log("FAIL payroll detail", e.message.split("\n")[0]); }

  // Popup: chi tiết đơn xin nghỉ
  try {
    await p.goto(`${FE}/manager/leave`);
    await p.waitForTimeout(2500);
    await p.locator("tbody tr").first().click();
    await p.waitForTimeout(800);
    await shot(p, "32-manager-popup-leave-detail", { full: false });
  } catch (e) { console.log("FAIL leave detail", e.message.split("\n")[0]); }

  // Popup: tạo đơn xin nghỉ
  try {
    await p.goto(`${FE}/manager/leave`);
    await p.waitForTimeout(2000);
    await p.getByRole("button", { name: /Tạo đơn xin nghỉ/ }).click();
    await p.waitForTimeout(800);
    await shot(p, "33-manager-popup-create-leave", { full: false });
  } catch (e) { console.log("FAIL create leave", e.message.split("\n")[0]); }
  await ctx.close();
}

// --- Nhân viên
{
  const ctx = await browser.newContext({ viewport });
  const p = await ctx.newPage();
  await login(p, STAFF);
  p.setDefaultTimeout(8000);
  await visit(p, STAFF_PAGES);
  try {
    await p.goto(`${FE}/employees/leave`);
    await p.waitForTimeout(2500);
    await p.getByRole("button", { name: /Tạo yêu cầu|Gửi yêu cầu|Xin nghỉ|Tạo/ }).first().click();
    await p.waitForTimeout(800);
    await shot(p, "34-staff-popup-create-leave", { full: false });
  } catch (e) { console.log("FAIL staff create leave", e.message.split("\n")[0]); }
  await ctx.close();
}

await browser.close();
console.log(`DONE ${results.length} anh -> ${OUT}`);
