/* global process */
/**
 * File: scripts/smoke-pages.js
 * Script kiểm tra tự động và chụp ảnh baseline cho Manager & Staff
 *
 * Cách chạy:
 *   1. Chụp ảnh baseline (trước khi sửa):
 *      node scripts/smoke-pages.js --baseline
 *
 *   2. Chạy smoke test kiểm tra các trang:
 *      node scripts/smoke-pages.js
 */

import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

export const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
export const BASE_URL = 'http://localhost:5173';

const BASELINE_MGR_DIR = path.resolve('scripts/baseline/manager');
const BASELINE_STF_DIR = path.resolve('scripts/baseline/staff');

export async function launchBrowser() {
  return await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--window-size=1280,900'
    ]
  });
}

export async function loginAs(page, userObj, defaultPath) {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle0' });
  await page.evaluate((u) => {
    localStorage.setItem('user', JSON.stringify(u));
    localStorage.setItem('token', 'mock-jwt-token-' + u.id);
    localStorage.setItem('rememberMe', 'true');
    sessionStorage.setItem('user', JSON.stringify(u));
    sessionStorage.setItem('token', 'mock-jwt-token-' + u.id);
  }, userObj);
  await page.goto(`${BASE_URL}${defaultPath}`, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 600));
}

const MANAGER_USER = {
  id: "QL001",
  userId: "USR-MGR-001",
  employeeId: "QL001",
  name: "Quản Lý Cửa Hàng",
  email: "quanly@smartscheduling.vn",
  role: "manager",
  roleTag: "Manager",
  roleTags: ["Manager"],
  status: "Đang làm việc",
};

const STAFF_AN = {
  id: "NV001",
  userId: "USR-STF-001",
  employeeId: "NV001",
  employeeCode: "NV001",
  name: "Nguyễn Văn An",
  email: "nguyenvanan@gmail.com",
  role: "staff",
  roleTag: "Shift_Leader",
  roleTags: ["Shift_Leader"],
  status: "Đang làm việc",
};

const STAFF_CUONG = {
  id: "NV003",
  userId: "USR-STF-003",
  employeeId: "NV003",
  employeeCode: "NV003",
  name: "Lê Minh Cường",
  email: "leminhcuong@gmail.com",
  role: "staff",
  roleTag: "Cashier",
  roleTags: ["Cashier"],
  status: "Đang làm việc",
};

const MANAGER_PAGES = [
  { id: "01_dashboard", name: "Tổng quan", path: "/manager/dashboard" },
  { id: "02_shift_config", name: "Ca & ràng buộc", path: "/manager/shift-config" },
  { id: "03_availability", name: "Khả năng làm việc", path: "/manager/availability" },
  { id: "04_schedule_auto", name: "Tạo lịch tự động", path: "/manager/schedule" },
  { id: "05_schedule_created", name: "Lịch đã tạo", path: "/manager/schedule/created" },
  { id: "06_shift_exchange", name: "Đổi ca", path: "/manager/shift-exchange" },
  { id: "07_open_shifts", name: "Ca trực mở", path: "/manager/open-shifts" },
  { id: "08_employees", name: "Quản lý nhân viên", path: "/manager/employees" },
  { id: "09_leave", name: "Đơn xin nghỉ", path: "/manager/leave" },
  { id: "10a_attendance_list", name: "Chấm công (danh sách)", path: "/manager/attendance" },
  { id: "11_work_hours", name: "Giờ làm", path: "/manager/work-hours" },
  { id: "12_payroll", name: "Tính lương", path: "/manager/payroll" },
  { id: "13_reports", name: "Báo cáo", path: "/manager/reports" },
  { id: "14_assistant", name: "Trợ lý AI", path: "/manager/assistant" },
];

const STAFF_PAGES = [
  { id: "01_schedule", name: "Lịch của tôi", path: "/employees/schedule" },
  { id: "02_availability", name: "Đăng ký rảnh/bận", path: "/employees/availability" },
  { id: "03_shift_exchange", name: "Đổi ca", path: "/employees/shift-exchange" },
  { id: "04_open_shifts", name: "Ca trực mở", path: "/employees/open-shifts" },
  { id: "05_leave", name: "Nghỉ phép", path: "/employees/leave" },
  { id: "06_attendance", name: "Chấm công", path: "/employees/attendance" },
  { id: "07_profile", name: "Thông tin cá nhân", path: "/employees/profile" },
];

async function captureBaselines() {
  console.log("=== BẮT ĐẦU CHỤP ẢNH BASELINE (1280px) ===");
  fs.mkdirSync(BASELINE_MGR_DIR, { recursive: true });
  fs.mkdirSync(BASELINE_STF_DIR, { recursive: true });

  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // 1. Chụp các trang Manager
  console.log("\n--- CHỤP TRANG MANAGER ---");
  await loginAs(page, MANAGER_USER, "/manager/dashboard");

  for (const p of MANAGER_PAGES) {
    try {
      await page.goto(`${BASE_URL}${p.path}`, { waitUntil: "networkidle0", timeout: 8000 });
      await new Promise((r) => setTimeout(r, 1000));
      const outFile = path.join(BASELINE_MGR_DIR, `${p.id}.png`);
      await page.screenshot({ path: outFile, fullPage: false });
      console.log(`[MANAGER] ${p.name} -> ${p.id}.png`);

      // Riêng trang Chấm công: chụp thêm chế độ bảng lưới & tab Có giải trình
      if (p.id === "10a_attendance_list") {
        // Thử tìm nút chuyển sang Bảng chấm công (Lưới)
        const gridBtn = await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('button'));
          const b = btns.find(el => el.textContent.includes('Bảng chấm công') || el.textContent.includes('Lưới'));
          if (b) { b.click(); return true; }
          return false;
        });
        if (gridBtn) {
          await new Promise((r) => setTimeout(r, 800));
          await page.screenshot({ path: path.join(BASELINE_MGR_DIR, `10b_attendance_grid.png`), fullPage: false });
          console.log(`[MANAGER] Chấm công (chế độ lưới) -> 10b_attendance_grid.png`);
        }

        // Chuyển lại tab / tìm tab Có giải trình
        const explainTab = await page.evaluate(() => {
          const btns = Array.from(document.querySelectorAll('button, a'));
          const b = btns.find(el => el.textContent.includes('Có giải trình') || el.textContent.includes('Giải trình'));
          if (b) { b.click(); return true; }
          return false;
        });
        if (explainTab) {
          await new Promise((r) => setTimeout(r, 800));
          await page.screenshot({ path: path.join(BASELINE_MGR_DIR, `10c_attendance_explanation_tab.png`), fullPage: false });
          console.log(`[MANAGER] Chấm công (tab Có giải trình) -> 10c_attendance_explanation_tab.png`);
        }
      }
    } catch (err) {
      console.error(`[ERROR MANAGER ${p.name}]:`, err.message);
    }
  }

  // 2. Chụp các trang Staff (Nguyễn Văn An)
  console.log("\n--- CHỤP TRANG STAFF (Nguyễn Văn An) ---");
  await loginAs(page, STAFF_AN, "/employees/schedule");

  for (const p of STAFF_PAGES) {
    try {
      await page.goto(`${BASE_URL}${p.path}`, { waitUntil: "networkidle0", timeout: 8000 });
      await new Promise((r) => setTimeout(r, 1000));
      const outFile = path.join(BASELINE_STF_DIR, `${p.id}.png`);
      await page.screenshot({ path: outFile, fullPage: false });
      console.log(`[STAFF] ${p.name} -> ${p.id}.png`);

      // Chụp Modal chi tiết nếu là Nghỉ phép, Đổi ca, Ca trực mở
      if (p.id === "05_leave" || p.id === "03_shift_exchange" || p.id === "04_open_shifts") {
        const clickedRow = await page.evaluate(() => {
          const row = document.querySelector('tbody tr') || document.querySelector('.cursor-pointer');
          if (row) {
            row.click();
            return true;
          }
          return false;
        });
        if (clickedRow) {
          await new Promise((r) => setTimeout(r, 800));
          await page.screenshot({ path: path.join(BASELINE_STF_DIR, `${p.id}_modal.png`), fullPage: false });
          console.log(`[STAFF MODAL] ${p.name} modal -> ${p.id}_modal.png`);
          // Đóng modal
          await page.keyboard.press('Escape');
          await new Promise((r) => setTimeout(r, 400));
        }
      }
    } catch (err) {
      console.error(`[ERROR STAFF ${p.name}]:`, err.message);
    }
  }

  await browser.close();
  console.log("\n=== HOÀN TẤT CHỤP ẢNH BASELINE ===");
}

async function runSmokeTests() {
  console.log("=== BẮT ĐẦU CHẠY SMOKE TEST TOÀN DIỆN ===");
  const browser = await launchBrowser();
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (!text.includes('React DevTools') && !text.includes('favicon')) {
        consoleErrors.push(text);
      }
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(`PAGEERROR: ${err.message}`);
  });

  const report = {
    manager: [],
    staffAn: [],
    staffCuong: [],
    menuIssues: [],
  };

  async function checkPageCriteria(pageName, urlPath) {
    const issues = [];
    consoleErrors.length = 0;

    await page.goto(`${BASE_URL}${urlPath}`, { waitUntil: "networkidle0", timeout: 8000 }).catch(e => {
      issues.push(`Giao diện không tải được trong 8s: ${e.message}`);
    });

    // Chờ 1.5s để component mount và fetch dữ liệu
    await new Promise((r) => setTimeout(r, 1500));

    // 1. Kiểm tra văn bản cấm
    const pageText = await page.evaluate(() => document.body.innerText || '');
    const forbiddenPatterns = [
      { pattern: /\bundefined\b/i, name: "undefined" },
      { pattern: /\bNaN\b/, name: "NaN" },
      { pattern: /\[object Object\]/, name: "[object Object]" },
      { pattern: /\bnull\b/, name: "null" },
    ];
    for (const fp of forbiddenPatterns) {
      if (fp.pattern.test(pageText)) {
        issues.push(`Văn bản trang chứa '${fp.name}'`);
      }
    }

    // 2. Kiểm tra spinner / chữ đang tải sau 5s
    const loadingState = await page.evaluate(() => {
      const body = document.body.innerText || '';
      const hasLoadingText = /Đang tải dữ liệu|Đang tải ca|Đang tải\.\.\./i.test(body);
      const hasSpinner = document.querySelector('.animate-spin') !== null;
      return { hasLoadingText, hasSpinner };
    });
    if (loadingState.hasLoadingText || loadingState.hasSpinner) {
      issues.push(`Vẫn còn trạng thái đang tải / spinner`);
    }

    // 3. Khung lỗi "Không tải được"
    if (/Không tải được/i.test(pageText)) {
      issues.push(`Chứa thông báo lỗi 'Không tải được'`);
    }

    // 4. Avatar "?"
    const questionAvatar = await page.evaluate(() => {
      const avatars = Array.from(document.querySelectorAll('*'));
      return avatars.some(el => {
        const t = el.innerText?.trim();
        return (t === '?' || t === '??') && el.classList?.contains('rounded-full');
      });
    });
    if (questionAvatar) {
      issues.push(`Avatar hiển thị dấu '?'`);
    }

    // 5. Console errors
    if (consoleErrors.length > 0) {
      issues.push(`Có ${consoleErrors.length} lỗi console: ${consoleErrors[0]}`);
    }

    // 6. Kiểm tra Menu Icons rơi về home (ngôi nhà)
    const houseIcons = await page.evaluate(() => {
      // Tìm các menu item ngoài Dashboard/Tổng quan có icon home
      const navLinks = Array.from(document.querySelectorAll('aside nav a, nav a'));
      const wrongHouse = [];
      for (const a of navLinks) {
        const text = a.innerText?.trim();
        if (text && !text.includes('Tổng quan')) {
          // Kiểm tra svg path có phải home: "M3 10.5 12 3l9 7.5"
          const path = a.querySelector('svg path');
          if (path && path.getAttribute('d')?.includes('M3 10.5 12 3l9 7.5')) {
            wrongHouse.push(text);
          }
        }
      }
      return wrongHouse;
    });
    if (houseIcons.length > 0) {
      issues.push(`Menu icons fallback về icon ngôi nhà: ${houseIcons.join(', ')}`);
    }

    return issues;
  }

  // 1. Kiểm tra Manager Pages
  console.log("\n--- TEST TRANG MANAGER ---");
  await loginAs(page, MANAGER_USER, "/manager/dashboard");

  for (const p of MANAGER_PAGES) {
    const issues = await checkPageCriteria(p.name, p.path);
    const status = issues.length === 0 ? "PASS" : "FAIL";
    report.manager.push({ page: p.name, path: p.path, status, issues });
    console.log(`[${status}] ${p.name}: ${issues.length === 0 ? "OK" : issues.join("; ")}`);
  }

  // 2. Kiểm tra Staff Pages (Nguyễn Văn An)
  console.log("\n--- TEST TRANG STAFF (Nguyễn Văn An) ---");
  await loginAs(page, STAFF_AN, "/employees/schedule");

  for (const p of STAFF_PAGES) {
    const issues = await checkPageCriteria(p.name, p.path);

    // Kiểm tra rò rỉ dữ liệu của nhân viên khác (NV003 Lê Minh Cường)
    const pageText = await page.evaluate(() => document.body.innerText || '');
    if (p.id !== "03_shift_exchange" && pageText.includes("Lê Minh Cường")) {
      issues.push("Lộ dữ liệu nhân viên khác (Lê Minh Cường)");
    }

    const status = issues.length === 0 ? "PASS" : "FAIL";
    report.staffAn.push({ page: p.name, path: p.path, status, issues });
    console.log(`[${status}] ${p.name}: ${issues.length === 0 ? "OK" : issues.join("; ")}`);
  }

  // 3. Kiểm tra Staff Pages (Lê Minh Cường) để đảm bảo không rò rỉ dữ liệu Nguyễn Văn An
  console.log("\n--- TEST TRANG STAFF (Lê Minh Cường - Kiểm tra cách ly dữ liệu) ---");
  await loginAs(page, STAFF_CUONG, "/employees/schedule");

  for (const p of STAFF_PAGES) {
    const issues = await checkPageCriteria(p.name, p.path);

    const pageText = await page.evaluate(() => document.body.innerText || '');
    if (p.id !== "03_shift_exchange" && pageText.includes("Nguyễn Văn An")) {
      issues.push("Lộ dữ liệu nhân viên khác (Nguyễn Văn An)");
    }

    const status = issues.length === 0 ? "PASS" : "FAIL";
    report.staffCuong.push({ page: p.name, path: p.path, status, issues });
    console.log(`[${status}] ${p.name}: ${issues.length === 0 ? "OK" : issues.join("; ")}`);
  }

  await browser.close();
  fs.writeFileSync('scripts/smoke_report.json', JSON.stringify(report, null, 2));
  console.log("\n=== BÁO CÁO SMOKE TEST ĐÃ ĐƯỢC LƯU VÀO scripts/smoke_report.json ===");
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--baseline')) {
    await captureBaselines();
  } else {
    await runSmokeTests();
  }
}

main().catch(err => {
  console.error("FATAL ERROR:", err);
  process.exit(1);
});
