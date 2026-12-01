import { CATEGORIES, WEEK_MINUTES } from "./ideal-week";
import type { Block, Category } from "./ideal-week";

export function plannedTime(blocks: readonly Block[]) {
  const categories = new Map<Category, { minutes: number; activities: Map<string, number> }>();
  let buffer = 0;
  let allocated = 0;

  for (const { category, activity, duration } of blocks) {
    allocated += duration;
    if (category === "Buffer") {
      buffer += duration;
      continue;
    }

    const totals = categories.get(category) ?? { minutes: 0, activities: new Map() };
    totals.minutes += duration;
    totals.activities.set(activity, (totals.activities.get(activity) ?? 0) + duration);
    categories.set(category, totals);
  }

  return {
    categories: CATEGORIES.flatMap((category) => {
      const totals = categories.get(category);
      return totals ? [{ category, ...totals }] : [];
    }),
    activity: allocated - buffer,
    buffer,
    unallocated: WEEK_MINUTES - allocated,
  };
}

export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} ${hours === 1 ? "hour" : "hours"}`);
  if (remainder || !hours) parts.push(`${remainder} ${remainder === 1 ? "minute" : "minutes"}`);
  return parts.join(" ");
}
