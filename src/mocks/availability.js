const STORAGE_PREFIX = "smart-scheduling.mock-availability";

export const MOCK_SHIFT_TYPES = [
  { id: "morning", name: "Ca sáng", start_time: "06:00", end_time: "12:00" },
  { id: "afternoon", name: "Ca chiều", start_time: "12:00", end_time: "17:00" },
  { id: "evening", name: "Ca tối", start_time: "17:00", end_time: "22:00" },
];

function dateFromIso(value) {
  const [year, month, day] = String(value).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function makeDeadline(weekStart) {
  const deadline = dateFromIso(weekStart);
  deadline.setDate(deadline.getDate() - 3); // Thứ Sáu trước tuần đăng ký.
  deadline.setHours(23, 59, 59, 999);
  return deadline.toISOString();
}

function storageKey(userId, weekStart) {
  return `${STORAGE_PREFIX}.${userId ?? "staff"}.${weekStart}`;
}

function readRecord(userId, weekStart) {
  try {
    const saved = localStorage.getItem(storageKey(userId, weekStart));
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function getMockAvailability({ week_start: weekStart, user_id: userId } = {}) {
  const saved = weekStart ? readRecord(userId, weekStart) : null;
  return {
    week_start: weekStart,
    deadline_at: saved?.deadline_at ?? (weekStart ? makeDeadline(weekStart) : null),
    shifts: MOCK_SHIFT_TYPES.map((shift) => ({ ...shift })),
    days: saved?.days ?? [],
    submitted_at: saved?.submitted_at ?? null,
  };
}

export function saveMockAvailability(payload) {
  const { week_start: weekStart, user_id: userId } = payload;
  const deadlineAt = makeDeadline(weekStart);

  if (Date.now() > new Date(deadlineAt).getTime()) {
    const error = new Error("Đã quá hạn đăng ký.");
    error.response = { status: 422, data: { message: error.message } };
    throw error;
  }

  const saved = {
    ...payload,
    deadline_at: deadlineAt,
    submitted_at: new Date().toISOString(),
  };
  localStorage.setItem(storageKey(userId, weekStart), JSON.stringify(saved));
  return saved;
}

