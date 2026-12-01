import { Button } from "@ui-sdk/react/button";
import { DAY_MINUTES, formatRange, formatTime, WEEKDAYS } from "../core/ideal-week";
import type { Segment } from "../core/ideal-week";

export type OpenBlock = (segment: Segment, trigger: HTMLElement) => void;

const categoryClasses = {
  Work: "bg-work",
  Travel: "bg-travel",
  Routine: "bg-routine",
  Rest: "bg-rest",
  Goal: "bg-goal",
  Hobby: "bg-hobby",
  Buffer:
    "border-dashed bg-[repeating-linear-gradient(135deg,var(--color-buffer)_0_6px,var(--color-surface)_6px_12px)]",
} as const;

const AXIS_MINUTES = Array.from({ length: 8 }, (_, index) => index * 180);

function calendarPositions(segments: readonly Segment[]) {
  const ends = new Map<number, number[]>();
  for (const { start, end } of segments) {
    const starts = ends.get(end) ?? [];
    starts.push(start);
    ends.set(end, starts);
  }

  // Stretch short intervals together across the week so even one-minute blocks have room for labels.
  const positions = [0];
  for (let minute = 1; minute <= DAY_MINUTES; minute++) {
    const minimum = (ends.get(minute) ?? []).map((start) => positions[start] + 68);
    positions.push(Math.max(positions[minute - 1] + 0.45, ...minimum));
  }

  return positions;
}

export function SegmentButton({
  segment,
  onOpen,
  position,
}: {
  segment: Segment;
  onOpen: OpenBlock;
  position?: { top: number; height: number };
}) {
  const { block, weekday, start, end } = segment;
  const time = formatRange(start, end);
  return (
    <Button
      type="button"
      className={`grid min-w-0 cursor-pointer gap-x-3 rounded-lg border border-control px-2.5 py-1.5 text-left text-ink hover:border-accent hover:inset-ring hover:inset-ring-accent ${categoryClasses[block.category]} ${position ? "absolute inset-x-1 content-start text-xs leading-4 focus-visible:z-10 focus-visible:outline-offset-1" : "min-h-12 w-full grid-cols-[auto_minmax(0,1fr)] items-center text-sm"}`}
      aria-haspopup="dialog"
      aria-label={`${block.activity}, ${block.category}, ${WEEKDAYS[weekday]} ${time}`}
      title={block.activity}
      style={position}
      onClick={(event) => onOpen(segment, event.currentTarget)}
    >
      <span
        className={
          position
            ? "text-xs text-muted tabular-nums"
            : "row-span-2 text-xs text-muted tabular-nums"
        }
      >
        {time}
      </span>
      <strong className={position ? "truncate" : "wrap-anywhere"}>{block.activity}</strong>
      <span className="text-xs text-muted">{block.category}</span>
    </Button>
  );
}

export function WeekCalendar({
  days,
  onAdd,
  onOpen,
}: {
  days: readonly Segment[][];
  onAdd: (day: number, trigger: HTMLElement) => void;
  onOpen: OpenBlock;
}) {
  const positions = calendarPositions(days.flat());
  const height = positions[DAY_MINUTES];

  return (
    <section
      className="hidden grid-cols-[3.75rem_repeat(7,minmax(0,1fr))] rounded-xl border border-line bg-surface calendar:grid"
      aria-label="Week calendar"
    >
      <div aria-hidden="true">
        <div className="flex h-14 items-center justify-between gap-1 border-b border-line px-1" />
        <div className="relative" style={{ height }}>
          {AXIS_MINUTES.map((minute) => (
            <span
              className="absolute right-2 pt-1 text-xs text-muted tabular-nums"
              key={minute}
              style={{ top: positions[minute] }}
            >
              {formatTime(minute)}
            </span>
          ))}
        </div>
      </div>
      {WEEKDAYS.map((day, index) => (
        <section key={day} className="min-w-0 border-l border-line" aria-label={day}>
          <div className="flex h-14 items-center justify-between gap-1 border-b border-line px-1">
            <h2 className="min-w-0 text-xs font-semibold wrap-anywhere">{day}</h2>
            <Button
              type="button"
              className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg text-xl leading-none text-accent hover:bg-canvas"
              aria-haspopup="dialog"
              aria-label={`Add block on ${day}`}
              onClick={(event) => onAdd(index, event.currentTarget)}
            >
              <span aria-hidden="true">+</span>
            </Button>
          </div>
          <div className="relative" style={{ height }}>
            {AXIS_MINUTES.map((minute) => (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 border-t border-line"
                key={minute}
                style={{ top: positions[minute] }}
              />
            ))}
            {days[index].map((segment) => (
              <SegmentButton
                key={`${segment.block.id}:${segment.start}`}
                segment={segment}
                onOpen={onOpen}
                position={{
                  top: positions[segment.start] + 2,
                  height: positions[segment.end] - positions[segment.start] - 4,
                }}
              />
            ))}
          </div>
        </section>
      ))}
    </section>
  );
}
