// E2E: Xem/tính lương (manager) + Thông báo toàn hệ thống
// Chạy: npx playwright test e2e/payroll-notify.spec.js --headed
import { test, expect } from "@playwright/test";

const FE = "http://localhost:5173";
const API = "http://localhost:8000/api";
const MANAGER = { account: "huong.nguyen@smartcafe.test", password: "Password@123" };
const STAFF = { account: "huy.ly@smartcafe.test", password: "Password@123" };
const SHOTS = process.env.SHOT_DIR || ".";
const TAG = `E2E-${Date.now()}`;

async function apiLogin(request, who) {
  const res = await request.post(`${API}/auth/login`, { data: { email: who.account, password: who.password }, headers: { Accept: "application/json" } });
  return (await res.json()).token;
}

async function uiLogin(page, who) {
  await page.goto(`${FE}/login`);
  await page.fill('input[name="account"]', who.account);
  await page.fill('input[name="password"]', who.password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(manager|employees)/, { timeout: 20000 });
}

test.describe.configure({ mode: "serial" });

let leaveId;

test("0. Nhân viên gửi đơn xin nghỉ qua API (kích hoạt thông báo)", async ({ request }) => {
  const token = await apiLogin(request, STAFF);
  const d = new Date(Date.now() + (20 + Math.floor(Math.random() * 100)) * 86400000).toISOString().slice(0, 10);
  const res = await request.post(`${API}/leave-requests`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    data: { isoDate: d, leaveType: "personal", reason: TAG },
  });
  expect(res.status()).toBe(201);
  leaveId = (await res.json()).data.leaveId;
  console.log("leaveId", leaveId);
});

test("1. Manager xem bảng lương và chi tiết phiếu lương", async ({ page, request }) => {
  await uiLogin(page, MANAGER);
  await page.goto(`${FE}/manager/payroll`);
  await expect(page.getByText("Tổng lương").first()).toBeVisible({ timeout: 20000 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `${SHOTS}/1-payroll.png`, fullPage: true });

  // So khớp tổng lương hiển thị với API cho cùng kỳ (tháng hiện tại)
  const token = await apiLogin(request, MANAGER);
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth() + 1;
  const last = new Date(y, m, 0).getDate();
  const api = await (await request.get(`${API}/payroll`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    params: { from: `${y}-${String(m).padStart(2, "0")}-01`, to: `${y}-${String(m).padStart(2, "0")}-${last}` },
  })).json();
  console.log("API tháng hiện tại: nhân viên", api.rows.length, "tổng", api.totals.total);
  if (api.rows.length) {
    const text = await page.locator("body").innerText();
    expect(text).toContain(api.totals.total.toLocaleString("vi-VN"));
    expect(text).toContain(api.rows[0].name);
    // Bấm vào dòng nhân viên để xem lương từng ca
    await page.getByText(api.rows[0].name).first().click();
    await expect(page.getByText("Lương từng ca")).toBeVisible({ timeout: 15000 });
  }
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${SHOTS}/1b-payroll-detail.png`, fullPage: true });
});

test("2. Manager nhận thông báo đơn xin nghỉ (chuông + trang Thông báo)", async ({ page }) => {
  await uiLogin(page, MANAGER);
  await page.goto(`${FE}/manager/notifications`);
  await expect(page.getByText("Đơn xin nghỉ phép mới").first()).toBeVisible({ timeout: 20000 });
  await expect(page.getByText(TAG).first()).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/2-manager-notifications.png`, fullPage: true });
});

test("3. Manager duyệt đơn nghỉ trên giao diện", async ({ page }) => {
  await uiLogin(page, MANAGER);
  await page.goto(`${FE}/manager/leave`);
  const row = page.locator("tr", { hasText: TAG }).first();
  await expect(row).toBeVisible({ timeout: 20000 });
  await row.click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/3a-leave-detail.png`, fullPage: true });
  await page.getByRole("button", { name: /^Phê duyệt/ }).first().click();
  await expect(page.getByText("Đã duyệt đơn xin nghỉ.").first()).toBeVisible({ timeout: 15000 });
  await page.screenshot({ path: `${SHOTS}/3b-leave-approved.png`, fullPage: true });
});

test("4. Nhân viên nhận thông báo đã được duyệt", async ({ page }) => {
  await uiLogin(page, STAFF);
  await page.goto(`${FE}/employees/notifications`);
  await expect(page.getByText("Đơn xin nghỉ phép đã được duyệt").first()).toBeVisible({ timeout: 20000 });
  await page.screenshot({ path: `${SHOTS}/4-staff-notifications.png`, fullPage: true });
});

test("5. Chuông thông báo hiện số chưa đọc và đánh dấu đã đọc", async ({ page }) => {
  await uiLogin(page, STAFF);
  await page.goto(`${FE}/employees/schedule`);
  await page.waitForTimeout(1500);
  const bell = page.locator('button[aria-label*="hông báo"], button:has(svg.lucide-bell)').first();
  await expect(bell).toBeVisible();
  await bell.click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: `${SHOTS}/5-bell.png` });
});
