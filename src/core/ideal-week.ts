export const WEEKDAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const CATEGORIES = ["Work", "Travel", "Routine", "Rest", "Goal", "Hobby", "Buffer"] as const;
export type Category = (typeof CATEGORIES)[number];

export const DAY_MINUTES = 24 * 60;
export const WEEK_MINUTES = 7 * DAY_MINUTES;
export const MAX_ACTIVITY_LENGTH = 100;

export type Block = {
  id: string;
  activity: string;
  category: Category;
  weekday: number;
  start: number;
  duration: number;
};

export type IdealWeek = {
  id: "ideal-week";
  version: 1;
  revision: string | null;
  blocks: Block[];
};

export type Segment = { block: Block; weekday: number; start: number; end: number };

export type WeekChange =
  | { kind: "add" | "edit"; block: Block }
  | { kind: "delete"; id: Block["id"] };

export class InvalidWeekError extends Error {}

export class OverlapError extends Error {
  constructor(public readonly conflict: Segment) {
    super("The block overlaps another saved block.");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= min && value <= max;
}

function isBlock(value: unknown): value is Block {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    value.id.length > 0 &&
    typeof value.activity === "string" &&
    value.activity.trim().length > 0 &&
    value.activity.length <= MAX_ACTIVITY_LENGTH &&
    CATEGORIES.some((category) => value.category === category) &&
    isIntegerInRange(value.weekday, 0, 6) &&
    isIntegerInRange(value.start, 0, DAY_MINUTES - 1) &&
    isIntegerInRange(value.duration, 1, WEEK_MINUTES)
  );
}

export function emptyWeek(): IdealWeek {
  return { id: "ideal-week", version: 1, revision: null, blocks: [] };
}

export function splitBlock(block: Block): Segment[] {
  const segments: Segment[] = [];
  let { weekday, start, duration } = block;

  while (duration > 0) {
    const end = Math.min(start + duration, DAY_MINUTES);
    segments.push({ block, weekday, start, end });
    duration -= end - start;
    start = 0;
    weekday = (weekday + 1) % WEEKDAYS.length;
  }

  return segments;
}

export function weekSegments(blocks: readonly Block[]): Segment[] {
  return blocks.flatMap(splitBlock).sort((a, b) => a.weekday - b.weekday || a.start - b.start);
}

export function findOverlap(block: Block, others: readonly Block[]): Segment | undefined {
  const segments = splitBlock(block);
  return weekSegments(others).find((other) =>
    segments.some(
      (part) => part.weekday === other.weekday && part.start < other.end && other.start < part.end,
    ),
  );
}

export function validateSavedWeek(value: unknown): IdealWeek {
  if (
    !isRecord(value) ||
    value.id !== "ideal-week" ||
    value.version !== 1 ||
    typeof value.revision !== "string" ||
    !value.revision ||
    !Array.isArray(value.blocks) ||
    value.blocks.length > WEEK_MINUTES ||
    !Array.from(value.blocks).every(isBlock)
  ) {
    throw new InvalidWeekError("Invalid or unsupported ideal week.");
  }

  const blocks: Block[] = value.blocks;
  const segments = weekSegments(blocks);
  const hasOverlap = segments.some((segment, index) => {
    const previous = segments[index - 1];
    return previous?.weekday === segment.weekday && previous.end > segment.start;
  });
  if (new Set(blocks.map((block) => block.id)).size !== blocks.length || hasOverlap) {
    throw new InvalidWeekError("The ideal week contains duplicate IDs or overlapping blocks.");
  }

  return { id: value.id, version: value.version, revision: value.revision, blocks };
}

export function applyChange(blocks: readonly Block[], change: WeekChange): Block[] {
  if (change.kind === "delete") {
    if (!blocks.some((block) => block.id === change.id)) throw new Error("Missing block.");
    return blocks.filter((block) => block.id !== change.id);
  }

  const { block } = change;
  if (!isBlock(block)) throw new Error("Invalid block.");
  const others = blocks.filter((saved) => saved.id !== block.id);
  const exists = others.length < blocks.length;
  if ((change.kind === "edit") !== exists) {
    throw new Error("Unexpected block ID.");
  }

  const conflict = findOverlap(block, others);
  if (conflict) throw new OverlapError(conflict);
  return change.kind === "add"
    ? [...blocks, block]
    : blocks.map((saved) => (saved.id === block.id ? block : saved));
}

export function formatTime(minute: number): string {
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}

export function formatRange(start: number, end: number): string {
  return `${formatTime(start)}–${formatTime(end)}`;
}

export function parseTime(value: string): number {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}
