import { DAY_MINUTES, formatRange, WEEKDAYS } from "../core/ideal-week";
import type { Segment } from "../core/ideal-week";
import { formatDuration } from "../core/planned-time";
import { SegmentButton } from "./WeekCalendar";
import type { OpenBlock } from "./WeekCalendar";

function FreeTime({ start, end }: { start: number; end: number }) {
  return (
    <li className="agenda-free">
      <span className="block-time">{formatRange(start, end)}</span>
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
    <section className="day-agenda" aria-label="Day agenda">
      <div className="agenda-header">
        <label htmlFor="agenda-day">Agenda day</label>
        <select
          id="agenda-day"
          value={day}
          onChange={(event) => onDayChange(Number(event.target.value))}
        >
          {WEEKDAYS.map((name, index) => (
            <option key={name} value={index}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <ul className="agenda-list">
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
