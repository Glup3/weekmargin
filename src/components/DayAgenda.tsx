import { DAY_MINUTES, formatRange, WEEKDAYS } from "../core/ideal-week";
import type { Segment } from "../core/ideal-week";
import { formatDuration } from "../core/planned-time";
import { ChoiceField } from "./ChoiceField";
import { SegmentButton } from "./WeekCalendar";
import type { OpenBlock } from "./WeekCalendar";

function FreeTime({ start, end }: { start: number; end: number }) {
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 px-2.5 py-2 text-sm text-muted">
      <span className="text-xs tabular-nums">{formatRange(start, end)}</span>
      <span>{formatDuration(end - start)} unallocated</span>
    </li>
  );
}

export function DayAgenda({
  day,
  segments,
  onDayChange,
  onOpen,
}: {
  day: number;
  segments: readonly Segment[];
  onDayChange: (day: number) => void;
  onOpen: OpenBlock;
}) {
  const lastEnd = segments.at(-1)?.end ?? 0;
  return (
    <section
      className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:p-5 calendar:hidden"
      aria-label="Day agenda"
    >
      <div className="sm:max-w-56">
        <ChoiceField
          label="Agenda day"
          options={WEEKDAYS}
          value={WEEKDAYS[day]}
          onChange={(value) => onDayChange(WEEKDAYS.indexOf(value))}
        />
      </div>
      <ul className="grid gap-2">
        {segments.map((segment, index) => {
          const previousEnd = segments[index - 1]?.end ?? 0;
          return (
            <AgendaEntry
              key={`${segment.block.id}:${segment.start}`}
              segment={segment}
              previousEnd={previousEnd}
              onOpen={onOpen}
            />
          );
        })}
        {lastEnd < DAY_MINUTES && <FreeTime start={lastEnd} end={DAY_MINUTES} />}
      </ul>
    </section>
  );
}

function AgendaEntry({
  segment,
  previousEnd,
  onOpen,
}: {
  segment: Segment;
  previousEnd: number;
  onOpen: OpenBlock;
}) {
  return (
    <>
      {previousEnd < segment.start && <FreeTime start={previousEnd} end={segment.start} />}
      <li>
        <SegmentButton segment={segment} onOpen={onOpen} />
      </li>
    </>
  );
}
