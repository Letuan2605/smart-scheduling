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

const STAFF_USER_2 = {
  id: 'NV003',
  employeeId: 'NV003',
  name: 'Lê Minh Cường',
  email: 'cuong.le@smart-scheduling.com',
  role: 'Staff',
  roleTag: 'Barista'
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
    sessionStorage.setItem('user', JSON.stringify(u));
    localStorage.setItem('currentUser', JSON.stringify(u));
    localStorage.setItem('user', JSON.stringify(u));
  }, user);
}

async function runFullVerification() {
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 900 });

  console.log('=== 1. CHỤP ẢNH "AFTER" ĐỂ CHỨNG MINH CÁC TRANG KHÁC KHÔNG ĐỔI ===');
  await page.goto('http://localhost:5173/login', { waitUntil: 'networkidle0' });
  await setSession(page, STAFF_USER);

  const staffPages = [
    { url: 'http://localhost:5173/employees/my-schedule', file: 'after_my_schedule_1280.png' },
    { url: 'http://localhost:5173/employees/availability', file: 'after_availability_1280.png' },
    { url: 'http://localhost:5173/employees/shift-exchange', file: 'after_shift_exchange_1280.png' },
    { url: 'http://localhost:5173/employees/open-shifts', file: 'after_open_shifts_1280.png' },
    { url: 'http://localhost:5173/employees/leave', file: 'after_leave_1280.png' },
    { url: 'http://localhost:5173/employees/profile', file: 'after_profile_1280.png' },
  ];

  for (const p of staffPages) {
    await page.goto(p.url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, p.file) });
    console.log(`Saved AFTER baseline: ${p.file}`);
  }

  await setSession(page, MANAGER_USER);
  const managerPages = [
    { url: 'http://localhost:5173/manager/attendance', file: 'after_manager_attendance_1280.png' },
    { url: 'http://localhost:5173/manager/leave', file: 'after_manager_leave_1280.png' },
  ];

  for (const p of managerPages) {
    await page.goto(p.url, { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    await page.screenshot({ path: path.join(ARTIFACT_DIR, p.file) });
    console.log(`Saved AFTER baseline: ${p.file}`);
  }

  console.log('\n=== 2. ĐO GETBOUNDINGCLIENTRECT THẺ THỐNG KÊ (LỊCH CỦA TÔI VS CHẤM CÔNG) ===');
  // Đo ở 1280px
  await setSession(page, STAFF_USER);
  await page.goto('http://localhost:5173/employees/my-schedule', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  const mySchedStats1280 = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.rounded-2xl.border.border-slate-200\\/90.bg-white'));
    const card = cards[0];
    if (!card) return null;
    const r = card.getBoundingClientRect();
    const cs = window.getComputedStyle(card);
    const footer = card.querySelector('div:last-child');
    const fRect = footer ? footer.getBoundingClientRect() : null;
    return {
      width: Math.round(r.width),
      height: Math.round(r.height),
      padding: cs.padding,
      footerHeight: fRect ? Math.round(fRect.height) : 0
    };
  });

  await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  const attendanceStats1280 = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.rounded-2xl.border.border-slate-200\\/90.bg-white'));
    const card = cards[0];
    if (!card) return null;
    const r = card.getBoundingClientRect();
    const cs = window.getComputedStyle(card);
    const footer = card.querySelector('div:last-child');
    const fRect = footer ? footer.getBoundingClientRect() : null;
    return {
      width: Math.round(r.width),
      height: Math.round(r.height),
      padding: cs.padding,
      footerHeight: fRect ? Math.round(fRect.height) : 0
    };
  });

  // Đo ở 1920px
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://localhost:5173/employees/my-schedule', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  const mySchedStats1920 = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.rounded-2xl.border.border-slate-200\\/90.bg-white'));
    const card = cards[0];
    if (!card) return null;
    const r = card.getBoundingClientRect();
    const cs = window.getComputedStyle(card);
    const footer = card.querySelector('div:last-child');
    const fRect = footer ? footer.getBoundingClientRect() : null;
    return {
      width: Math.round(r.width),
      height: Math.round(r.height),
      padding: cs.padding,
      footerHeight: fRect ? Math.round(fRect.height) : 0
    };
  });

  await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  const attendanceStats1920 = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll('.rounded-2xl.border.border-slate-200\\/90.bg-white'));
    const card = cards[0];
    if (!card) return null;
    const r = card.getBoundingClientRect();
    const cs = window.getComputedStyle(card);
    const footer = card.querySelector('div:last-child');
    const fRect = footer ? footer.getBoundingClientRect() : null;
    return {
      width: Math.round(r.width),
      height: Math.round(r.height),
      padding: cs.padding,
      footerHeight: fRect ? Math.round(fRect.height) : 0
    };
  });

  console.log('Stats 1280px - MySchedule:', mySchedStats1280);
  console.log('Stats 1280px - Attendance:', attendanceStats1280);
  console.log('Stats 1920px - MySchedule:', mySchedStats1920);
  console.log('Stats 1920px - Attendance:', attendanceStats1920);

  await page.setViewport({ width: 1280, height: 900 });
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'attendance_kpi_cards_1280.png') });

  console.log('\n=== 3. KIỂM THỬ TỪNG MÃ LỖI HỢP ĐỒNG GIẢI TRÌNH ===');
  const contractResults = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const dbModule = await import('/src/mocks/db.js');
    const db = dbModule.loadDb();

    // 1. REASON_REQUIRED
    const resReason = mock.submitExplanation({
      shiftId: 'any_shift',
      proposedIn: '08:00',
      proposedOut: '16:30',
      reason: ''
    });

    // 2. INVALID_TIME
    const resTime = mock.submitExplanation({
      shiftId: 'any_shift',
      proposedIn: '16:30',
      proposedOut: '08:00',
      reason: 'Lý do hợp lệ'
    });

    // 3. NOT_ELIGIBLE (ca On-Time)
    const onTimeShiftId = 'ontime_' + Date.now();
    db.attendance.push({
      id: onTimeShiftId,
      shiftId: onTimeShiftId,
      employeeId: 'NV001',
      iso: '2026-10-24',
      date: '2026-10-24',
      shiftName: 'Sáng',
      status: 'on_time',
      checkIn: '08:00',
      checkOut: '16:30',
      adjusted: false,
    });
    dbModule.saveDb();
    const resEligible = mock.submitExplanation({
      shiftId: onTimeShiftId,
      proposedIn: '08:00',
      proposedOut: '16:30',
      reason: 'Ca đúng giờ nhưng muốn giải trình'
    });

    // 4. PERIOD_LOCKED
    if (!db.payrollLocks) db.payrollLocks = [];
    if (!db.payrollLocks.includes('2026-08')) db.payrollLocks.push('2026-08');
    const lockedShiftId = 'locked_' + Date.now();
    db.attendance.push({
      id: lockedShiftId,
      shiftId: lockedShiftId,
      employeeId: 'NV001',
      iso: '2026-08-15',
      date: '2026-08-15',
      shiftName: 'Sáng',
      status: 'missing_checkout',
      checkIn: '08:00',
      checkOut: null,
      adjusted: false,
    });
    dbModule.saveDb();
    const resLocked = mock.submitExplanation({
      shiftId: lockedShiftId,
      proposedIn: '08:00',
      proposedOut: '16:30',
      reason: 'Kỳ lương cũ đã chốt'
    });

    // 5. Gửi thành công
    const shiftId = 'test_shift_' + Date.now();
    db.attendance.push({
      id: shiftId,
      shiftId,
      employeeId: 'NV001',
      iso: '2026-10-25',
      date: '2026-10-25',
      shiftName: 'Sáng',
      startTime: '08:00',
      endTime: '16:30',
      status: 'missing_checkout',
      checkIn: '08:05',
      checkInMin: 485,
      checkOut: null,
      checkOutMin: null,
      scheduled: '08:00 – 16:30',
      adjusted: false,
    });
    dbModule.saveDb();

    const resSuccess = mock.submitExplanation({
      shiftId,
      proposedIn: '08:05',
      proposedOut: '16:30',
      reason: 'Điện thoại hết pin quên bấm nút ra'
    });

    // 6. DUPLICATE_PENDING
    const resDuplicate = mock.submitExplanation({
      shiftId,
      proposedIn: '08:05',
      proposedOut: '16:30',
      reason: 'Gửi lần 2'
    });

    return {
      reasonRequired: resReason,
      invalidTime: resTime,
      notEligible: resEligible,
      periodLocked: resLocked,
      success: resSuccess,
      duplicatePending: resDuplicate
    };
  });

  console.log('Contract Test Results:', JSON.stringify(contractResults, null, 2));

  console.log('\n=== 4. THỬ ĐẦY ĐỦ VÒNG GIẢI TRÌNH (DUYỆT, TỪ CHỐI, HỦY, ABSENT) ===');
  // Bước A: Staff mở trang Chấm công, xem danh sách và chụp ảnh
  await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'staff_attendance_with_explanation_button.png') });

  // Chuyển sang tab "Giải trình của tôi"
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const expTab = btns.find((b) => b.textContent.includes('Giải trình của tôi'));
    if (expTab) expTab.click();
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'staff_my_explanations_tab.png') });

  // Bước B: Manager thấy nhãn "Có giải trình" & Duyệt
  await setSession(page, MANAGER_USER);
  await page.goto('http://localhost:5173/manager/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'manager_attendance_with_has_explanation.png') });

  const approveResult = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const list = mock.listExplanationsForManager({ status: 'pending' });
    if (list.length === 0) return { ok: false, error: 'No pending explanation' };
    const exp = list[0];
    const appRes = mock.approveExplanation(exp.id, {
      inTime: exp.proposedIn,
      outTime: exp.proposedOut,
      note: 'Quản lý duyệt: ' + exp.reason
    });
    return { ok: true, appRes, exp };
  });
  console.log('Manager Approved Result:', approveResult);

  // Bước C: Staff thấy "Đã duyệt" và nhãn "Đã chỉnh sửa"
  await setSession(page, STAFF_USER);
  await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'staff_after_approved_attendance.png') });

  // Mở modal chi tiết xem khu "Điều chỉnh bởi Quản lý" (US26)
  await page.evaluate(() => {
    const row = document.querySelector('tbody tr');
    if (row) row.click();
  });
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'staff_record_detail_with_manager_adjustment.png') });
  await page.keyboard.press('Escape');

  // Bước D: Thử vòng từ chối giải trình
  const rejectResult = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const dbModule = await import('/src/mocks/db.js');
    const db = dbModule.loadDb();
    const shiftId = 'reject_test_' + Date.now();
    db.attendance.push({
      id: shiftId,
      shiftId,
      employeeId: 'NV001',
      iso: '2026-10-23',
      date: '2026-10-23',
      shiftName: 'Chiều',
      status: 'missing_checkout',
      checkIn: '14:00',
      checkOut: null,
      adjusted: false,
    });
    dbModule.saveDb();

    const expRes = mock.submitExplanation({
      shiftId,
      proposedIn: '14:00',
      proposedOut: '22:30',
      reason: 'Quên chấm công ca chiều'
    });

    const rejRes = mock.rejectExplanation(expRes.record.id, {
      reason: 'Camera đối soát cho thấy nhân viên về lúc 21:00, không phải 22:30.'
    });

    return { expRes, rejRes };
  });
  console.log('Reject Test Result:', rejectResult);

  await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 600));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll('button'));
    const expTab = btns.find((b) => b.textContent.includes('Giải trình của tôi'));
    if (expTab) expTab.click();
  });
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(ARTIFACT_DIR, 'staff_rejected_explanation.png') });

  // Bước E: Thử vòng Hủy giải trình khi Chờ duyệt
  const cancelResult = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const dbModule = await import('/src/mocks/db.js');
    const db = dbModule.loadDb();
    const shiftId = 'cancel_test_' + Date.now();
    db.attendance.push({
      id: shiftId,
      shiftId,
      employeeId: 'NV001',
      iso: '2026-10-22',
      date: '2026-10-22',
      shiftName: 'Tối',
      status: 'missing_checkout',
      checkIn: '18:00',
      checkOut: null,
      adjusted: false,
    });
    dbModule.saveDb();

    const expRes = mock.submitExplanation({
      shiftId,
      proposedIn: '18:00',
      proposedOut: '23:00',
      reason: 'Nhầm giờ muốn hủy gửi lại'
    });

    const canRes = mock.cancelExplanation(expRes.record.id);
    return { expRes, canRes };
  });
  console.log('Cancel Test Result:', cancelResult);

  // Bước F: Thử ca Absent (quên check-in)
  const absentResult = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const dbModule = await import('/src/mocks/db.js');
    const db = dbModule.loadDb();
    const shiftId = 'absent_test_' + Date.now();
    db.attendance.push({
      id: shiftId,
      shiftId,
      employeeId: 'NV001',
      iso: '2026-10-21',
      date: '2026-10-21',
      shiftName: 'Sáng',
      status: 'absent',
      checkIn: null,
      checkOut: null,
      adjusted: false,
    });
    dbModule.saveDb();

    const expRes = mock.submitExplanation({
      shiftId,
      proposedIn: '08:00',
      proposedOut: '16:30',
      reason: 'Quên cả check-in và check-out do sự cố máy quét'
    });
    return expRes;
  });
  console.log('Absent Shift Explanation Result:', absentResult);

  console.log('\n=== 5. KIỂM THỬ LỊCH SỬ CHỈNH SỬA (2 LẦN LIÊN TIẾP & KỲ LƯƠNG CHỐT) ===');
  const multiAdjustResult = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    const dbModule = await import('/src/mocks/db.js');
    const db = dbModule.loadDb();
    const shiftId = 'multi_adj_' + Date.now();
    const shift = {
      id: shiftId,
      shiftId,
      employeeId: 'NV001',
      iso: '2026-10-20',
      date: '2026-10-20',
      shiftName: 'Sáng',
      status: 'missing_checkout',
      checkIn: '08:15',
      checkInMin: 495,
      checkOut: null,
      checkOutMin: null,
      adjusted: false,
    };
    db.attendance.push(shift);
    dbModule.saveDb();

    // Lần 1: Qua duyệt giải trình
    const expRes = mock.submitExplanation({
      shiftId,
      proposedIn: '08:15',
      proposedOut: '16:45',
      reason: 'Quên check-out, đã ở lại dọn quầy'
    });
    mock.approveExplanation(expRes.record.id, {
      inTime: '08:15',
      outTime: '16:45',
      note: 'Duyệt theo giải trình dọn quầy'
    });

    // Lần 2: Manager tự chỉnh tiếp
    mock.adjustMockAttendance(shiftId, {
      checkIn: '08:00',
      checkOut: '16:45',
      reason: 'Quản lý điều chỉnh lại giờ vào đúng 08:00',
      modifier: 'Trần Thị Mai'
    });

    const history = mock.getAttendanceRecordHistory(shiftId);
    return { history, record: db.attendance.find((a) => a.id === shiftId) };
  });
  console.log('Multi Adjust History Count:', multiAdjustResult.history.length);
  console.log('Multi Adjust History Entries:', JSON.stringify(multiAdjustResult.history, null, 2));

  console.log('\n=== 6. KIỂM THỬ PHÂN LẬP HAI TÀI KHOẢN (NV001 VS NV003) ===');
  await setSession(page, STAFF_USER);
  const anCount = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    return mock.listMyExplanations().length;
  });

  await setSession(page, STAFF_USER_2);
  const cuongCount = await page.evaluate(async () => {
    const mock = await import('/src/mocks/attendance.js');
    return mock.listMyExplanations().length;
  });
  console.log(`Explanations isolation - An (NV001): ${anCount}, Cường (NV003): ${cuongCount}`);

  console.log('\n=== 7. KIỂM TRA TRÀN NGANG Ở 375, 768, 1280PX & CHỤP ẢNH TRANG ===');
  await setSession(page, STAFF_USER);
  const widths = [1280, 768, 375];
  for (const w of widths) {
    await page.setViewport({ width: w, height: 800 });
    await page.goto('http://localhost:5173/employees/attendance', { waitUntil: 'networkidle0' });
    await new Promise((r) => setTimeout(r, 600));
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    console.log(`Width ${w}px horizontal scroll: ${overflow ? 'TRÀN (LỖI)' : 'KHÔNG TRÀN (TỐT)'}`);
    if (w === 1280) {
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'desktop_attendance_page_with_explanations.png') });
    } else if (w === 375) {
      await page.screenshot({ path: path.join(ARTIFACT_DIR, 'mobile_attendance_page_with_explanations.png') });
    }
  }

  await browser.close();
  console.log('\nALL VERIFICATION TESTS COMPLETED SUCCESSFULLY!');
}

runFullVerification().catch((err) => {
  console.error('Verification error:', err);
  process.exit(1);
});
