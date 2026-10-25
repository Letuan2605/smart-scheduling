/* global process */
/**
 * Test Suite: US09 - Xem khả năng làm việc của nhân viên (View Staff Availability)
 * Các trường hợp kiểm thử:
 * 1. Nhân viên chưa đăng ký không tính Rảnh (registered = false, ô xám, không cộng vào tổng ca rảnh)
 * 2. Nhân viên trạng thái "Nghỉ việc" bị loại bỏ hoàn toàn khỏi danh sách
 * 3. Tổng số ca Rảnh + Bận khớp chính xác 100% số ô của các nhân viên đã đăng ký
 * 4. Đổi tuần hiển thị ra đúng dữ liệu và khoảng ngày của tuần đó
 */

import {
  initDb,
  loadDb,
  getNow,
  mondayOf,
  startOfDay,
  addDays,
  toISO,
  getWeeklyAvailability,
} from "../src/mocks/db.js";

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  [PASS] ${message}`);
    passed++;
  } else {
    console.error(`  [FAIL] ${message}`);
    failed++;
  }
}

console.log("=== BẮT ĐẦU KIỂM THỬ US09: KHẢ NĂNG LÀM VIỆC CỦA NHÂN VIÊN ===\n");

// Khởi tạo DB ban đầu
initDb(getNow());

const currentMonday = mondayOf(startOfDay(getNow()));
const nextMonday = addDays(currentMonday, 7);
const currentMondayIso = toISO(currentMonday);
const nextMondayIso = toISO(nextMonday);

// -----------------------------------------------------------------------------
// 1. KIỂM THỬ: Nhân viên chưa đăng ký không tính Rảnh
// -----------------------------------------------------------------------------
console.log("--- 1. KIỂM THỬ: Nhân viên chưa đăng ký không tính Rảnh ---");
{
  const dataNextWeek = getWeeklyAvailability(nextMondayIso);
  const activeCount = dataNextWeek.employees.length;

  // NV004 chưa đăng ký lịch rảnh tuần kế tiếp
  const nv004 = dataNextWeek.employees.find((e) => e.id === "NV004");
  assert(nv004 !== undefined, "Tìm thấy nhân viên NV004 trong danh sách nhân viên");
  assert(nv004 && nv004.registered === false, "NV004 có registered === false (Chưa đăng ký)");
  assert(nv004 && nv004.submittedAt === null, "NV004 có submittedAt === null");

  // Kiểm tra số lượng đã đăng ký / chưa đăng ký
  assert(
    dataNextWeek.summary.registeredCount === 4,
    `Số nhân viên đã đăng ký = 4 (thực tế: ${dataNextWeek.summary.registeredCount})`
  );
  assert(
    dataNextWeek.summary.unregisteredCount === 1,
    `Số nhân viên chưa đăng ký = 1 (thực tế: ${dataNextWeek.summary.unregisteredCount})`
  );
  assert(
    dataNextWeek.summary.registeredCount + dataNextWeek.summary.unregisteredCount === activeCount,
    "Tổng đã đăng ký + chưa đăng ký khớp tổng số nhân viên hiển thị"
  );

  // Kiểm tra ô của NV004 không được tính là Rảnh
  let nv004AvailableCount = 0;
  dataNextWeek.days.forEach((day) => {
    dataNextWeek.shifts.forEach((shift) => {
      if (nv004?.slots?.[`${day.dayIndex}_${shift.name}`] === "available") {
        nv004AvailableCount++;
      }
    });
  });
  assert(nv004AvailableCount === 0, "NV004 chưa đăng ký nên không có bất kỳ ca nào được tính là Rảnh (thực tế: 0)");
}

// -----------------------------------------------------------------------------
// 2. KIỂM THỬ: Nhân viên có trạng thái 'Nghỉ việc' bị loại bỏ
// -----------------------------------------------------------------------------
console.log("\n--- 2. KIỂM THỬ: Nhân viên 'Nghỉ việc' bị loại bỏ hoàn toàn ---");
{
  const data = getWeeklyAvailability(nextMondayIso);
  const resignedEmps = data.employees.filter((e) => e.status === "Nghỉ việc");
  assert(resignedEmps.length === 0, "Không có nhân viên 'Nghỉ việc' nào xuất hiện trong danh sách hiển thị");

  // Kiểm tra cụ thể nhân viên NV006 (status: 'Nghỉ việc')
  const nv006 = data.employees.find((e) => e.id === "NV006");
  assert(nv006 === undefined, "NV006 có status 'Nghỉ việc' đã bị loại bỏ khỏi bảng khả năng làm việc");

  // Thử thêm 1 nhân viên Nghỉ việc bất kỳ vào db và gọi lại
  const db = loadDb();
  db.employees.push({
    id: "NV_TEST_RESIGNED",
    name: "Nhân Viên Thôi Việc",
    roleTag: "Barista",
    status: "Nghỉ việc",
  });
  const dataAfter = getWeeklyAvailability(nextMondayIso);
  const foundTest = dataAfter.employees.find((e) => e.id === "NV_TEST_RESIGNED");
  assert(foundTest === undefined, "Nhân viên vừa nghỉ việc NV_TEST_RESIGNED bị loại trừ chính xác");

  // Dọn dẹp lại
  db.employees = db.employees.filter((e) => e.id !== "NV_TEST_RESIGNED");
}

// -----------------------------------------------------------------------------
// 3. KIỂM THỬ: Tổng Rảnh + Bận khớp 100% số ô của nhân viên đã đăng ký
// -----------------------------------------------------------------------------
console.log("\n--- 3. KIỂM THỬ: Tổng Rảnh + Bận khớp số ô ---");
{
  const data = getWeeklyAvailability(nextMondayIso);
  const { totalAvailable, totalBusy, registeredCount } = data.summary;
  const shiftCount = data.shifts.length; // Thường là 3 ca (Sáng, Chiều, Tối)
  const expectedTotalSlots = registeredCount * 7 * shiftCount; // Mỗi nhân viên 7 ngày x 3 ca = 21 ô

  assert(shiftCount > 0, `Số ca làm việc cấu hình từ US10 = ${shiftCount}`);
  assert(
    totalAvailable + totalBusy === expectedTotalSlots,
    `Tổng số ca Rảnh (${totalAvailable}) + Bận (${totalBusy}) = ${totalAvailable + totalBusy} khớp chính xác 100% số ô đã đăng ký (${expectedTotalSlots})`
  );

  // Kiểm tra từng nhân viên đã đăng ký: tổng Rảnh + Bận của họ phải đúng bằng 7 * shiftCount
  const registeredEmployees = data.employees.filter((e) => e.registered);
  let allEmpsMatch = true;
  registeredEmployees.forEach((emp) => {
    let empAvail = 0;
    let empBusy = 0;
    data.days.forEach((day) => {
      data.shifts.forEach((shift) => {
        const val = emp.slots?.[`${day.dayIndex}_${shift.name}`];
        if (val === "available") empAvail++;
        if (val === "busy") empBusy++;
      });
    });
    if (empAvail + empBusy !== 7 * shiftCount) {
      allEmpsMatch = false;
    }
  });
  assert(allEmpsMatch, "Mỗi nhân viên đã nộp đơn đều có tổng Rảnh + Bận đúng bằng 21 ô");
}

// -----------------------------------------------------------------------------
// 4. KIỂM THỬ: Đổi tuần ra đúng dữ liệu và khoảng ngày
// -----------------------------------------------------------------------------
console.log("\n--- 4. KIỂM THỬ: Đổi tuần ra đúng dữ liệu ---");
{
  // A. Tuần kế tiếp (next week)
  const dataNext = getWeeklyAvailability(nextMondayIso);
  assert(dataNext.weekMonday === nextMondayIso, `Tuần kế tiếp có weekMonday = ${nextMondayIso}`);
  assert(dataNext.summary.registeredCount === 4, "Tuần kế tiếp có 4 người đã gửi, 1 người chưa gửi");

  // B. Tuần hiện tại (current week)
  const dataCurrent = getWeeklyAvailability(currentMondayIso);
  assert(dataCurrent.weekMonday === currentMondayIso, `Tuần hiện tại có weekMonday = ${currentMondayIso}`);
  assert(dataCurrent.weekMonday !== dataNext.weekMonday, "Hai tuần có mốc Thứ 2 khác nhau");
  assert(
    dataCurrent.days[0].dateIso === currentMondayIso,
    `Ngày Thứ 2 của tuần hiện tại khớp ${currentMondayIso}`
  );
  assert(
    dataNext.days[0].dateIso === nextMondayIso,
    `Ngày Thứ 2 của tuần kế tiếp khớp ${nextMondayIso}`
  );
  assert(
    dataCurrent.summary.registeredCount === 5,
    `Tuần hiện tại đã đủ 5 nhân viên đăng ký (thực tế: ${dataCurrent.summary.registeredCount})`
  );
  assert(
    dataCurrent.summary.unregisteredCount === 0,
    "Tuần hiện tại có 0 nhân viên chưa đăng ký"
  );

  // C. Tuần tương lai chưa ai đăng ký (sau 3 tuần)
  const futureMondayIso = toISO(addDays(currentMonday, 21));
  const dataFuture = getWeeklyAvailability(futureMondayIso);
  assert(dataFuture.summary.registeredCount === 0, "Tuần tương lai chưa ai nộp: registeredCount === 0");
  assert(
    dataFuture.summary.unregisteredCount === dataFuture.summary.totalEmployees,
    "Tuần tương lai: 100% nhân viên ở trạng thái 'Chưa đăng ký'"
  );
  assert(dataFuture.summary.totalAvailable === 0, "Tuần tương lai: totalAvailable === 0");
  assert(dataFuture.summary.totalBusy === 0, "Tuần tương lai: totalBusy === 0");
}

console.log(`\n=== TỔNG KẾT US09: ${passed} PASS, ${failed} FAIL ===`);
if (failed > 0) {
  process.exit(1);
}
