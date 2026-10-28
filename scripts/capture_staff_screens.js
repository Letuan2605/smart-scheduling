/**
 * File: scripts/capture_staff_screens.js
 * Mục đích: Chụp ảnh giao diện 3 trang Staff (US08, US13, US19) ở 2 kích thước Desktop (1280x800) và Mobile (375x812)
 */
import path from "node:path";
import process from "node:process";
import { launchBrowser, createTrackedPage, loginAsStaff, sleep, BASE_URL } from "../tests/e2e/helpers.js";

const ARTIFACT_DIR = "C:\\Users\\Dell\\.gemini\\antigravity\\brain\\81d23576-cec1-4d0c-b99d-1f5076508c32";

const PAGES_TO_CAPTURE = [
  {
    name: "availability",
    route: "/employees/availability",
    title: "Đăng ký rảnh/bận",
  },
  {
    name: "schedule",
    route: "/employees/schedule",
    title: "Lịch của tôi",
  },
  {
    name: "open_shifts",
    route: "/employees/open-shifts",
    title: "Ca trực mở",
  },
];

async function capture() {
  console.log("Khởi động Chrome để chụp ảnh 3 trang Staff...");
  const browser = await launchBrowser();
  const { page } = await createTrackedPage(browser);

  try {
    // 1. Đăng nhập Staff NV001
    await loginAsStaff(page, "nguyenvanan@gmail.com", "12345678");
    await sleep(800);

    for (const p of PAGES_TO_CAPTURE) {
      console.log(`Chụp ảnh trang: ${p.title} (${p.route})...`);

      // Desktop: 1280x800
      await page.setViewport({ width: 1280, height: 800 });
      await page.goto(`${BASE_URL}${p.route}`, { waitUntil: "networkidle0" });
      await sleep(1000);
      const desktopPath = path.join(ARTIFACT_DIR, `screenshot_staff_${p.name}_desktop.png`);
      await page.screenshot({ path: desktopPath, fullPage: false });
      console.log(` -> Đã lưu Desktop: ${desktopPath}`);

      // Mobile: 375x812
      await page.setViewport({ width: 375, height: 812, isMobile: true, hasTouch: true });
      await sleep(500);
      const mobilePath = path.join(ARTIFACT_DIR, `screenshot_staff_${p.name}_mobile.png`);
      await page.screenshot({ path: mobilePath, fullPage: false });
      console.log(` -> Đã lưu Mobile: ${mobilePath}`);
    }

    console.log("Hoàn thành chụp ảnh cả 3 trang ở 2 kích thước!");
  } finally {
    await browser.close();
  }
}

capture().catch((err) => {
  console.error("Lỗi khi chụp ảnh:", err);
  process.exit(1);
});
