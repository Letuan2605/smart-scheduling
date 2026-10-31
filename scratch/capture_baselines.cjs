const puppeteer = require('puppeteer-core');
const path = require('path');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\Dell\\.gemini\\antigravity-ide\\brain\\7a5e7a43-7918-4e1f-a204-c66831514351';

const STAFF_USER = {
  id: 'NV001',
  employeeId: 'NV001',
  name: 'Nguyễn Văn An',
  email: 'an.nguyen@smart-scheduling.com',
  role: 'Staff',
  roleTag: 'Shift_Leader'
};

const MANAGER_USER = {
  id: 'NV000',
  employeeId: 'NV000',
  name: 'Trần Thị Mai',
  email: 'mai.tran@smart-scheduling.com',
  role: 'Manager'
};

async function setSession(page, user) {
  await page.evaluate((u) => {
    sessionStorage.setItem('SMART_SCHEDULING_AUTH_TOKEN', 'mock-token-' + u.id);
    sessionStorage.setItem('SMART_SCHEDULING_CURRENT_USER', JSON.stringify(u));
    sessionStorage.setItem('SMART_SCHEDULING_USER_ROLE', u.role);
    localStorage.setItem('currentUser', JSON.stringify(u));
  }, user);
}

async function captureBaselines() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  // Baseline 1-6: Staff pages
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
  await setSession(page, STAFF_USER);

  const staffPages = [
    { url: 'http://localhost:5173/employees/my-schedule', file: 'before_my_schedule_1280.png' },
    { url: 'http://localhost:5173/employees/availability', file: 'before_availability_1280.png' },
    { url: 'http://localhost:5173/employees/shift-exchange', file: 'before_shift_exchange_1280.png' },
    { url: 'http://localhost:5173/employees/open-shifts', file: 'before_open_shifts_1280.png' },
    { url: 'http://localhost:5173/employees/leave', file: 'before_leave_1280.png' },
    { url: 'http://localhost:5173/employees/profile', file: 'before_profile_1280.png' },
  ];

  for (const p of staffPages) {
    await page.goto(p.url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    const outPath = path.join(ARTIFACT_DIR, p.file);
    await page.screenshot({ path: outPath });
    console.log(`Saved baseline: ${p.file}`);
  }

  // Baseline 7-8: Manager pages
  await setSession(page, MANAGER_USER);
  const managerPages = [
    { url: 'http://localhost:5173/manager/attendance', file: 'before_manager_attendance_1280.png' },
    { url: 'http://localhost:5173/manager/leave', file: 'before_manager_leave_1280.png' },
  ];

  for (const p of managerPages) {
    await page.goto(p.url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 800));
    const outPath = path.join(ARTIFACT_DIR, p.file);
    await page.screenshot({ path: outPath });
    console.log(`Saved baseline: ${p.file}`);
  }

  await browser.close();
  console.log('ALL 8 BASELINES CAPTURED SUCCESSFULLY!');
}

captureBaselines().catch((err) => {
  console.error('Error capturing baselines:', err);
  process.exit(1);
});
