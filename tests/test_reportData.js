import test from "node:test";
import assert from "node:assert/strict";
import { aggregateTasks } from "../src/pages/manager/reports/reportData.js";

const task = (id, start, status, overrides = {}) => ({
  id,
  title: `Lịch ${id}`,
  category: "Vận hành",
  priority: "Cao",
  employeeId: "NV001",
  start,
  planned: 2,
  actual: status === "done" ? 1.5 : 0,
  status,
  conflict: false,
  ...overrides,
});

test("aggregateTasks filters selected dates and compares the immediately preceding range", () => {
  const tasks = [
    task(1, "2026-11-13T09:00:00", "done"),
    task(2, "2026-11-14T09:00:00", "overdue"),
    task(3, "2026-11-12T09:00:00", "done"),
    task(4, "2026-11-10T09:00:00", "done"),
  ];

  const report = aggregateTasks(tasks, { period: "custom", from: "2026-11-13", to: "2026-11-14" });

  assert.equal(report.summary.total, 2);
  assert.equal(report.summary.done, 1);
  assert.equal(report.summary.overdue, 1);
  assert.equal(report.prev.total, 1);
  assert.ok(report.insights.length >= 3);
});

test("aggregateTasks applies category, priority, status, and employee filters together", () => {
  const tasks = [
    task(1, "2026-11-13T09:00:00", "done"),
    task(2, "2026-11-13T10:00:00", "overdue", { employeeId: "NV002" }),
    task(3, "2026-11-13T11:00:00", "done", { category: "Kho hàng", priority: "Thấp" }),
  ];

  const report = aggregateTasks(tasks, {
    period: "custom",
    from: "2026-11-13",
    to: "2026-11-13",
    category: "Vận hành",
    priority: "Cao",
    status: "done",
    employeeId: "NV001",
  });

  assert.deepEqual(report.rows.map((row) => row.id), [1]);
  assert.equal(report.summary.total, 1);
});

test("aggregateTasks safely summarizes an empty result", () => {
  const report = aggregateTasks([], { period: "today" }, new Date(2026, 10, 13, 12));

  assert.equal(report.summary.total, 0);
  assert.equal(report.summary.score, 0);
  assert.deepEqual(report.insights, []);
});
