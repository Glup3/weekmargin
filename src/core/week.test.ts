import { expect, it } from "vite-plus/test";
import { mondayOfWeek } from "./week";

it.each([
  ["2026-03-23", "2026-03-23"],
  ["2026-03-29", "2026-03-23"],
  ["2027-01-01", "2026-12-28"],
  ["2024-02-29", "2024-02-26"],
])("returns the Monday for %s", (date, monday) => {
  expect(mondayOfWeek(date)).toBe(monday);
});

it.each(["2026-02-29", "2026-2-01", "2026-03-23T00:00:00Z"])("rejects %s", (date) => {
  expect(() => mondayOfWeek(date)).toThrow(RangeError);
});
