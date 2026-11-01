/**
 * Test E2E: Menu Accordion & Scroll To Top (Part 4)
 * Runner: node tests/e2e/test_menu.cjs
 */

const assert = require("assert");
const puppeteer = require("puppeteer-core");

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const BASE_URL = "http://localhost:5173";

async function runTests() {
  console.log(">>> [E2E] Khởi động Chrome headless cho test_menu.cjs...");
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--window-size=1440,900"],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  try {
    // 1. ĐĂNG NHẬP VỚI QUYỀN QUẢN LÝ (MANAGER)
    console.log("--- BƯỚC 1: Đăng nhập tài khoản Manager & Khởi tạo trang ---");
    await page.goto(`${BASE_URL}/login`, { waitUntil: "domcontentloaded" });
    await page.evaluate(() => {
      const user = {
        id: 1,
        employeeId: "QL001",
        name: "Quản lý mẫu",
        email: "manager@coffee.com",
        role: "manager",
      };
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", "mock-token-manager");
      sessionStorage.setItem("user", JSON.stringify(user));
      sessionStorage.setItem("token", "mock-token-manager");
    });

    await page.goto(`${BASE_URL}/manager/dashboard`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 600));

    // 2. KIỂM TRA MENU ACCORDION: CHỈ 1 NHÓM MỞ TẠI 1 THỜI ĐIỂM
    console.log("--- BƯỚC 2: Kiểm tra Menu Accordion trong Sidebar ---");

    // Click mở nhóm "Lịch làm việc"
    const scheduleGroupBtn = await page.waitForSelector("button ::-p-text(Lịch làm việc)");
    await scheduleGroupBtn.click();
    await new Promise((r) => setTimeout(r, 300));

    // Xác nhận "Tạo lịch tự động" đang hiển thị
    let scheduleSubItem = await page.$("a ::-p-text(Tạo lịch tự động)");
    assert.ok(scheduleSubItem, "Nhóm 'Lịch làm việc' phải mở và có mục 'Tạo lịch tự động'");

    // Bây giờ click mở nhóm "Chấm công & Giờ làm"
    const hrGroupBtn = await page.waitForSelector("button ::-p-text(Chấm công & Giờ làm)");
    await hrGroupBtn.click();
    await new Promise((r) => setTimeout(r, 300));

    // Xác nhận "Chấm công & Giờ làm" mở
    const hrSubItem = await page.$("a ::-p-text(Giờ làm)");
    assert.ok(hrSubItem, "Nhóm 'Chấm công & Giờ làm' phải mở và có mục 'Giờ làm'");

    // Xác nhận nhóm "Lịch làm việc" ĐÃ TỰ ĐỘNG ĐÓNG (Accordion behavior)
    scheduleSubItem = await page.$("a ::-p-text(Tạo lịch tự động)");
    assert.strictEqual(
      scheduleSubItem,
      null,
      "Nhóm 'Lịch làm việc' phải tự động đóng lại khi mở nhóm 'Chấm công & Giờ làm'"
    );
    console.log("✔ Menu Accordion hoạt động chuẩn xác: Mở nhóm này thì nhóm kia tự động đóng!");

    // 3. KIỂM TRA TỰ ĐỘNG CUỘN LÊN ĐẦU (SCROLL TO TOP = 0) KHI CHUYỂN TRANG (MANAGER)
    console.log("--- BƯỚC 3: Kiểm tra Scroll To Top khi chuyển trang (Manager) ---");
    await page.goto(`${BASE_URL}/manager/employees`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 500));

    // Cuộn container chính xuống 300px
    await page.evaluate(() => {
      const container = document.getElementById("app-panel-scroll");
      if (container) {
        container.scrollTop = 300;
      }
    });
    let currentScroll = await page.evaluate(() => {
      const c = document.getElementById("app-panel-scroll");
      return c ? c.scrollTop : 0;
    });
    assert.ok(currentScroll > 0, "Container phải đang được cuộn xuống trước khi chuyển trang");

    // Click chuyển sang trang "Ca & ràng buộc"
    const shiftConfigLink = await page.waitForSelector("aside a[href*='shift-config']");
    await shiftConfigLink.click();
    await new Promise((r) => setTimeout(r, 600));

    // Kiểm tra scrollTop đã quay về 0
    const scrollAfterNav = await page.evaluate(() => {
      const c = document.getElementById("app-panel-scroll");
      return c ? c.scrollTop : 0;
    });
    assert.strictEqual(
      scrollAfterNav,
      0,
      `Vị trí cuộn phải là 0 sau khi chuyển trang (thực tế: ${scrollAfterNav})`
    );
    console.log("✔ Trang Manager tự động cuộn lên đầu (scrollTop = 0) khi chuyển menu!");

    // 4. KIỂM TRA SCROLL TO TOP TRÊN TRANG NHÂN VIÊN (STAFF)
    console.log("--- BƯỚC 4: Kiểm tra Scroll To Top khi chuyển trang (Staff) ---");
    await page.evaluate(() => {
      const user = {
        id: "NV001",
        employeeId: "NV001",
        name: "Nguyễn Văn An",
        email: "nguyenvanan@gmail.com",
        role: "staff",
        roles: ["Phục vụ", "Thu ngân"],
      };
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem("token", "mock-token-staff");
      sessionStorage.setItem("user", JSON.stringify(user));
      sessionStorage.setItem("token", "mock-token-staff");
    });

    await page.goto(`${BASE_URL}/employees/schedule`, { waitUntil: "networkidle0" });
    await new Promise((r) => setTimeout(r, 500));

    // Cuộn xuống
    await page.evaluate(() => {
      const container = document.getElementById("app-panel-scroll");
      if (container) container.scrollTop = 250;
    });

    // Click chuyển sang trang "Đăng ký rảnh/bận"
    const availLink = await page.waitForSelector("aside a[href*='availability']");
    await availLink.click();
    await new Promise((r) => setTimeout(r, 600));

    const staffScrollAfter = await page.evaluate(() => {
      const c = document.getElementById("app-panel-scroll");
      return c ? c.scrollTop : 0;
    });
    assert.strictEqual(
      staffScrollAfter,
      0,
      `Vị trí cuộn của Staff phải là 0 sau khi chuyển menu (thực tế: ${staffScrollAfter})`
    );
    console.log("✔ Trang Staff tự động cuộn lên đầu (scrollTop = 0) khi chuyển menu!");

    // 5. KIỂM TRA FOCUS OUTLINE ĐƯỢC CHUẨN HÓA (KHÔNG CÒN VIỀN ĐEN THÔ)
    console.log("--- BƯỚC 5: Kiểm tra Viền Focus (Focus-Visible tinh tế) ---");
    const outlineInfo = await page.evaluate(() => {
      const link = document.querySelector("aside a");
      if (!link) return null;
      link.focus();
      const style = window.getComputedStyle(link);
      return {
        outlineStyle: style.outlineStyle,
        outlineColor: style.outlineColor,
      };
    });
    assert.ok(
      outlineInfo.outlineStyle === "none" ||
      !outlineInfo.outlineColor.includes("rgb(0, 0, 0)"),
      "Menu link không được có outline đen thô của trình duyệt"
    );
    console.log("✔ Viền focus tinh tế, không có viền đen thô!");

    console.log("\n=======================================================");
    console.log("TẤT CẢ CÁC BƯỚC KIỂM THỬ E2E CHO PHẦN 4 ĐÃ VƯỢT QUA 100%!");
    console.log("=======================================================\n");
  } finally {
    await browser.close();
  }
}

runTests().catch((err) => {
  console.error("❌ Lỗi kiểm thử E2E Menu:", err);
  process.exit(1);
});
