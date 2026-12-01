import { DAY_MINUTES, formatRange, formatTime, WEEKDAYS } from "../core/ideal-week";
import type { Segment } from "../core/ideal-week";

export type OpenBlock = (segment: Segment, trigger: HTMLButtonElement) => void;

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
    <button
      type="button"
      className="schedule-block"
      data-category={block.category}
      aria-haspopup="dialog"
      aria-label={`${block.activity}, ${block.category}, ${WEEKDAYS[weekday]} ${time}`}
      title={block.activity}
      style={position}
      onClick={(event) => onOpen(segment, event.currentTarget)}
    >
      <span className="block-time">{time}</span>
      <strong>{block.activity}</strong>
      <span className="block-category">{block.category}</span>
    </button>
  );
}

export function WeekCalendar({
  days,
  onAdd,
  onOpen,
}: {
  days: readonly Segment[][];
  onAdd: (day: number, trigger: HTMLButtonElement) => void;
  onOpen: OpenBlock;
}) {
  const positions = calendarPositions(days.flat());
  const height = positions[DAY_MINUTES];

  return (
    <section className="week-calendar" aria-label="Week calendar">
      <div className="calendar-axis" aria-hidden="true">
        <div className="calendar-day-header" />
        <div className="calendar-track" style={{ height }}>
          {AXIS_MINUTES.map((minute) => (
            <span className="axis-time" key={minute} style={{ top: positions[minute] }}>
              {formatTime(minute)}
            </span>
          ))}
        </div>
      </div>
      {WEEKDAYS.map((day, index) => (
        <section key={day} className="calendar-day" aria-label={day}>
          <div className="calendar-day-header">
            <h2>{day}</h2>
            <button
              type="button"
              className="calendar-add"
              aria-haspopup="dialog"
              aria-label={`Add block on ${day}`}
              onClick={(event) => onAdd(index, event.currentTarget)}
            >
              <span aria-hidden="true">+</span>
            </button>
          </div>
          <div className="calendar-track" style={{ height }}>
            {AXIS_MINUTES.map((minute) => (
              <span
                aria-hidden="true"
                className="calendar-rule"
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
