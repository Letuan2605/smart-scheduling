// MOCK-ONLY: xóa khi có backend.
function toIsoDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function currentWeekStart() {
  const monday = new Date();
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
  monday.setHours(0, 0, 0, 0);
  return toIsoDate(monday);
}

export function getMockNotifications(user) {
  const email = user?.email || `staff-${user?.id ?? "mock"}@smart-scheduling.local`;
  let exchangeNotifications;
  try {
    const saved = JSON.parse(localStorage.getItem("smart-scheduling.mock-notifications.v1") || "[]");
    exchangeNotifications = (Array.isArray(saved) ? saved : []).filter((notification) =>
      (notification.recipient_email && notification.recipient_email === email)
      || (notification.recipient_role && notification.recipient_role === String(user?.role ?? "").toLowerCase()),
    );
  } catch {
    exchangeNotifications = [];
  }

  if (user?.role !== "staff") return exchangeNotifications;
  const weekStart = currentWeekStart();
  return [
    {
      id: "mock-official-schedule",
      type: "schedule_published",
      title: "Lịch làm việc mới",
      message: "Lịch chính thức tuần này đã được công bố. Bấm để xem lịch của bạn.",
      week_start: weekStart,
      target_url: `/employees/schedule?week=${weekStart}`,
      created_at: new Date().toISOString(),
      read: false,
    },
    ...exchangeNotifications,
  ];
}

