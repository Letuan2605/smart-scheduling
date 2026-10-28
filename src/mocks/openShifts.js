import { addMockAcceptedShift } from "./mySchedule.js";

const STORAGE_KEY = "mockOpenShiftst";

const initialOpenShifts = [
  {
    id: 101,
    date: "2026-10-14",
    shift_name: "Sáng",
    start_time: "06:00",
    end_time: "12:00",
    role_tag: "Phục vụ",
    needed_count: 1,
    registered_count: 0,
    remaining_count: 1,
    status: "open",
    bonus: 50000,
    version: 1,
  },
  {
    id: 102,
    date: "2026-10-16",
    shift_name: "Chiều",
    start_time: "12:00",
    end_time: "17:00",
    role_tag: "Pha chế",
    needed_count: 1,
    registered_count: 0,
    remaining_count: 1,
    status: "open",
    bonus: 60000,
    version: 1,
  },
  {
    id: 103,
    date: "2026-10-18",
    shift_name: "Tối",
    start_time: "17:00",
    end_time: "22:00",
    role_tag: "Phục vụ",
    needed_count: 2,
    registered_count: 1,
    remaining_count: 1,
    status: "open",
    bonus: 75000,
    version: 1,
  },
];

function readShifts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // Dùng dữ liệu ban đầu nếu localStorage chưa có hoặc dữ liệu lưu bị lỗi.
  }

  return initialOpenShifts.map((shift) => ({ ...shift }));
}

function saveShifts(shifts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(shifts));
}

function createMockConflict(message) {
  const error = new Error(message);
  error.response = { status: 409, data: { message } };
  return error;
}

export function getMockOpenShifts(params = {}) {
  const shifts = readShifts();
  if (params.status === "open") {
    return shifts.filter((shift) => shift.status === "open" && shift.remaining_count > 0);
  }
  return shifts;
}

export function acceptMockOpenShift(id) {
  const shifts = readShifts();
  const shift = shifts.find((item) => String(item.id) === String(id));

  if (!shift || shift.status !== "open" || shift.remaining_count <= 0) {
    throw createMockConflict("Ca này đã có người nhận.");
  }

  shift.registered_count += 1;
  shift.remaining_count -= 1;
  shift.version += 1;
  if (shift.remaining_count === 0) shift.status = "filled";

  saveShifts(shifts);
  addMockAcceptedShift(shift);
  return { message: "Nhận ca thành công", data: { ...shift } };
}

