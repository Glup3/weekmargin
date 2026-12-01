/** Return the Monday of an ISO calendar date already resolved in the planning time zone. */
export function mondayOfWeek(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    throw new RangeError("Expected an ISO calendar date (YYYY-MM-DD)");
  }

  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(`${isoDate}T`)) {
    throw new RangeError("Invalid calendar date");
  }

  const daysSinceMonday = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - daysSinceMonday);
  return date.toISOString().split("T")[0];
}
