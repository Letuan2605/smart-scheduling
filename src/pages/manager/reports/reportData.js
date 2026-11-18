import { mockEmployees } from "../../../services/employeeService.js";

export const CATEGORIES = ["Vận hành", "Dịch vụ", "Kho hàng", "Đào tạo", "Hành chính"];
export const PRIORITIES = ["Cao", "Trung bình", "Thấp"];
export const STATUS_LABEL = {
  done: "Hoàn thành",
  doing: "Đang làm",
  todo: "Chưa bắt đầu",
  overdue: "Quá hạn",
  cancelled: "Đã hủy",
};
export const PERIODS = [
  { value: "today", label: "Hôm nay" },
  { value: "week", label: "Tuần này" },
  { value: "month", label: "Tháng này" },
  { value: "custom", label: "Tùy chọn" },
];
export const HOURS = Array.from({ length: 12 }, (_, i) => i + 7);
export const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const DAY = 24 * 60 * 60 * 1000;
const ACTIVE_EMPLOYEES = mockEmployees.filter((employee) => employee.status === "Đang làm việc");

const seeded = (seed) => () => {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
};

function buildMockTasks() {
  const random = seeded(42)();
  const pick = (items) => items[Math.floor(random() * items.length)];

  // Mock tạm cho đến khi API trả về lịch/task chi tiết cùng người được phân công.
  return Array.from({ length: 400 }, (_, index) => {
    const start = new Date(Date.now() - Math.floor(random() * 180) * DAY);
    start.setHours(7 + Math.floor(random() * HOURS.length), Math.floor(random() * 4) * 15, 0, 0);
    const planned = pick([0.5, 1, 1.5, 2, 3]);
    const probability = random();
    const status =
      probability < 0.58 ? "done" : probability < 0.7 ? "doing" : probability < 0.82 ? "todo" : probability < 0.96 ? "overdue" : "cancelled";

    return {
      id: index + 1,
      title: `Ca công việc ${index + 1}`,
      category: pick(CATEGORIES),
      priority: pick(PRIORITIES),
      employeeId: pick(ACTIVE_EMPLOYEES).id,
      start: start.toISOString(),
      planned,
      actual: status === "done" ? +(planned * (0.7 + random() * 0.7)).toFixed(1) : 0,
      status,
      conflict: random() < 0.06,
    };
  });
}

const MOCK_TASKS = buildMockTasks();
const round = (value, digits = 1) => Number(value.toFixed(digits));
const sum = (rows, key) => rows.reduce((total, row) => total + (Number(row[key]) || 0), 0);
const localDateKey = (date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const formatDate = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (date, days) => new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
const mondayOf = (date) => addDays(startOfDay(date), -((date.getDay() + 6) % 7));

export function getPeriodRange(filters = {}, now = new Date()) {
  let start;
  let end;
  const period = filters.period || "month";

  if (period === "today") {
    start = startOfDay(now);
    end = addDays(start, 1);
  } else if (period === "week") {
    start = mondayOf(now);
    end = addDays(start, 7);
  } else if (period === "custom" && filters.from && filters.to) {
    start = startOfDay(new Date(`${filters.from}T00:00:00`));
    end = addDays(startOfDay(new Date(`${filters.to}T00:00:00`)), 1);
  } else {
    start = new Date(now.getFullYear(), now.getMonth(), 1);
    end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  }

  const duration = Math.max(1, Math.round((end - start) / DAY));
  return { start, end, duration, period };
}

function filterRows(tasks, filters, start, end) {
  return tasks.filter((task) => {
    const timestamp = new Date(task.start).getTime();
    return (
      Number.isFinite(timestamp) &&
      timestamp >= start.getTime() &&
      timestamp < end.getTime() &&
      (!filters.category || task.category === filters.category) &&
      (!filters.priority || task.priority === filters.priority) &&
      (!filters.status || task.status === filters.status) &&
      (!filters.employeeId || task.employeeId === filters.employeeId)
    );
  });
}

// Điểm hiệu suất cân bằng tỷ lệ hoàn thành, đúng hạn và lịch không bị trùng.
export function summarize(rows) {
  const total = rows.length;
  const done = rows.filter((task) => task.status === "done").length;
  const overdue = rows.filter((task) => task.status === "overdue").length;
  const cancelled = rows.filter((task) => task.status === "cancelled").length;
  const conflicts = rows.filter((task) => task.conflict).length;
  const plannedHours = sum(rows, "planned");
  const actualHours = sum(rows, "actual");
  const completionRate = total ? (done / total) * 100 : 0;
  const score = total
    ? Math.round((completionRate * 0.4) + ((1 - (overdue + cancelled) / total) * 30) + ((1 - conflicts / total) * 30))
    : 0;

  return {
    total,
    done,
    completionRate: round(completionRate),
    overdue,
    cancelled,
    conflicts,
    plannedHours: round(plannedHours),
    actualHours: round(actualHours),
    resourceUsage: plannedHours ? round((actualHours / plannedHours) * 100) : 0,
    score,
  };
}

function buildSeries(rows, range) {
  const dayCount = Math.max(1, Math.ceil((range.end - range.start) / DAY));
  const step = dayCount > 21 ? 7 : 1;
  const bucketCount = Math.ceil(dayCount / step);
  const buckets = Array.from({ length: bucketCount }, (_, index) => {
    const date = addDays(range.start, index * step);
    return {
      label: step === 1
        ? `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`
        : `Tuần ${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
      done: 0,
      planned: 0,
      actual: 0,
    };
  });

  rows.forEach((task) => {
    const index = Math.floor((startOfDay(new Date(task.start)) - range.start) / DAY / step);
    const bucket = buckets[index];
    if (!bucket) return;
    if (task.status === "done") bucket.done += 1;
    bucket.planned += Number(task.planned) || 0;
    bucket.actual += Number(task.actual) || 0;
  });

  return buckets.map((bucket) => ({
    ...bucket,
    planned: round(bucket.planned),
    actual: round(bucket.actual),
  }));
}

function makeInsights(summary, rows, heat) {
  if (!summary.total) return [];

  const insights = [];
  const weekdayLate = WEEKDAYS.map((label, index) => ({
    label,
    count: rows.filter((task) => task.status === "overdue" && (new Date(task.start).getDay() + 6) % 7 === index).length,
  })).sort((a, b) => b.count - a.count)[0];
  const peakSlot = heat.reduce(
    (best, slot) => (slot.done > best.done ? slot : best),
    { done: 0, hour: null },
  );
  const categoryHours = CATEGORIES.map((name) => ({
    name,
    hours: sum(rows.filter((task) => task.category === name), "actual"),
  })).sort((a, b) => b.hours - a.hours);

  if (weekdayLate?.count) {
    insights.push({ level: "warn", text: `${weekdayLate.label} có nhiều lịch quá hạn nhất (${weekdayLate.count} lịch). Cân nhắc giảm tải ngày này.` });
  }
  if (summary.resourceUsage > 110) {
    insights.push({ level: "warn", text: `Thời gian thực tế vượt kế hoạch ${summary.resourceUsage - 100}%. Hãy điều chỉnh định mức giờ cho kỳ tới.` });
  } else {
    insights.push({ level: "info", text: `Mức sử dụng nguồn lực hiện là ${summary.resourceUsage}%. Theo dõi các ca có chênh lệch lớn để cân bằng phân công.` });
  }
  if (peakSlot.done && peakSlot.hour !== null) {
    insights.push({ level: "info", text: `Khung ${peakSlot.hour}:00–${peakSlot.hour + 1}:00 có nhiều lịch hoàn thành nhất. Ưu tiên xếp việc quan trọng vào giờ này.` });
  }
  if (categoryHours[0]?.hours) {
    insights.push({ level: "info", text: `${categoryHours[0].name} đang tốn nhiều thời gian nhất (${categoryHours[0].hours} giờ thực tế).` });
  }
  if (summary.conflicts) {
    insights.push({ level: "danger", text: `Phát hiện ${summary.conflicts} lịch trùng; nên rà soát trước khi chốt lịch.` });
  }
  if (insights.length < 3) {
    const pending = rows.filter((task) => task.status === "doing" || task.status === "todo").length;
    insights.push({
      level: pending ? "warn" : "info",
      text: pending
        ? `Còn ${pending} lịch chưa hoàn tất. Nên rà soát tải công việc trước khi nhận thêm lịch mới.`
        : `Tỷ lệ hoàn thành đạt ${summary.completionRate}%. Tiếp tục duy trì nhịp phân công hiện tại.`,
    });
  }
  if (insights.length < 3) {
    insights.push({
      level: "info",
      text: `Kế hoạch là ${summary.plannedHours} giờ; thực tế đã ghi nhận ${summary.actualHours} giờ trong kỳ.`,
    });
  }
  return insights.slice(0, 5);
}

// Hàm tổng hợp thuần, nhận danh sách task và bộ lọc để có thể kiểm thử độc lập với UI.
export function aggregateTasks(tasks, filters = {}, now = new Date()) {
  const range = getPeriodRange(filters, now);
  const rows = filterRows(tasks, filters, range.start, range.end);
  const previousRange = range.period === "month"
    ? {
        start: new Date(range.start.getFullYear(), range.start.getMonth() - 1, 1),
        end: range.start,
      }
    : {
        start: addDays(range.start, -range.duration),
        end: range.start,
      };
  const summary = summarize(rows);
  const previousRows = filterRows(tasks, filters, previousRange.start, previousRange.end);
  const byCategory = CATEGORIES.map((name) => ({
    name,
    value: round(sum(rows.filter((task) => task.category === name), "actual")),
  })).filter((item) => item.value > 0);
  const byEmployee = ACTIVE_EMPLOYEES.map((employee) => ({
    name: employee.name,
    value: round(sum(rows.filter((task) => task.employeeId === employee.id), "actual")),
  })).filter((item) => item.value > 0).sort((a, b) => b.value - a.value).slice(0, 5);
  const heat = WEEKDAYS.map((label) => ({
    label,
    hours: HOURS.map((hour) => {
      const inSlot = rows.filter((task) => {
        const date = new Date(task.start);
        return (date.getDay() + 6) % 7 === WEEKDAYS.indexOf(label) && date.getHours() === hour;
      });
      return { hour, count: inSlot.length, done: inSlot.filter((task) => task.status === "done").length };
    }),
  }));
  const heatValues = heat.flatMap((day) => day.hours);
  const insights = makeInsights(summary, rows, heatValues);

  return {
    rows,
    summary,
    prev: summarize(previousRows),
    series: buildSeries(rows, range),
    byCategory,
    byEmployee,
    heat,
    insights,
    range: {
      from: localDateKey(range.start),
      to: localDateKey(addDays(range.end, -1)),
      label: `${formatDate(range.start)} – ${formatDate(addDays(range.end, -1))}`,
    },
  };
}

export async function fetchTasks() {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return MOCK_TASKS;
}

export function buildReport(tasks, filters, now) {
  return aggregateTasks(tasks, filters, now);
}

// Xuất CSV có BOM để Excel hiển thị đúng tiếng Việt.
export function exportCsv(rows) {
  const employeeNames = Object.fromEntries(ACTIVE_EMPLOYEES.map((employee) => [employee.id, employee.name]));
  const escape = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const headers = ["ID", "Tiêu đề", "Danh mục", "Ưu tiên", "Nhân viên", "Bắt đầu", "Dự kiến (giờ)", "Thực tế (giờ)", "Trạng thái"];
  const lines = rows.map((task) =>
    [
      task.id,
      task.title,
      task.category,
      task.priority,
      employeeNames[task.employeeId] || task.employeeId,
      new Date(task.start).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short", hour12: false }),
      task.planned,
      task.actual,
      STATUS_LABEL[task.status],
    ].map(escape).join(","),
  );
  const blob = new Blob(["\uFEFF" + [headers.map(escape).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `thong-ke-${localDateKey(new Date())}.csv`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export { ACTIVE_EMPLOYEES as REPORT_EMPLOYEES };
