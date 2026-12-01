import { expect, it } from "vite-plus/test";
import { WEEK_MINUTES } from "./ideal-week";
import type { Block } from "./ideal-week";
import { plannedTime } from "./planned-time";

it("counts each saved duration once and reconciles exactly to 168 hours", () => {
  const french: Block = {
    id: "french",
    category: "Goal",
    activity: "French",
    weekday: 0,
    start: 1200,
    duration: 20,
  };
  const totals = plannedTime([
    french,
    { ...french, id: "copy", weekday: 1, duration: 45 },
    { id: "sleep", category: "Rest", activity: "Sleep", weekday: 6, start: 1380, duration: 480 },
    { id: "gap", category: "Buffer", activity: "Buffer", weekday: 0, start: 425, duration: 10 },
  ]);

  expect(totals.categories).toEqual([
    { category: "Rest", minutes: 480, activities: new Map([["Sleep", 480]]) },
    { category: "Goal", minutes: 65, activities: new Map([["French", 65]]) },
  ]);
  expect(totals.activity).toBe(545);
  expect(totals.buffer).toBe(10);
  expect(totals.unallocated).toBe(9525);
  expect(totals.activity + totals.buffer + totals.unallocated).toBe(WEEK_MINUTES);
  expect(plannedTime([])).toEqual({
    categories: [],
    activity: 0,
    buffer: 0,
    unallocated: WEEK_MINUTES,
  });
});
