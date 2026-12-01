import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "@ui-sdk/react/collapsible";
import type { Block } from "../core/ideal-week";
import { formatDuration, plannedTime } from "../core/planned-time";

export function PlannedTime({ blocks }: { blocks: readonly Block[] }) {
  const totals = plannedTime(blocks);
  const summary = [
    ["Activities planned", totals.activity],
    ["Buffer planned", totals.buffer],
    ["Unallocated", totals.unallocated],
  ] as const;

  return (
    <section
      className="mt-6 rounded-xl border border-line bg-surface p-4 sm:p-6"
      aria-labelledby="planned-title"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 id="planned-title" className="text-xl font-semibold tracking-tight">
          Planned time
        </h2>
        <p className="text-sm text-muted">168 hours in your ideal week</p>
      </div>
      <dl className="my-4 grid gap-2 sm:grid-cols-3">
        {summary.map(([label, minutes]) => (
          <div
            key={label}
            className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1 rounded-lg bg-canvas px-3 py-2.5 sm:grid"
          >
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="text-base font-semibold tabular-nums sm:text-xl">
              {formatDuration(minutes)}
            </dd>
          </div>
        ))}
      </dl>
      {totals.categories.map(({ category, minutes, activities }) => (
        <Collapsible key={category} className="border-t border-line text-sm">
          <CollapsibleTrigger
            aria-label={`${category}, ${formatDuration(minutes)} planned`}
            className="group flex min-h-11 w-full cursor-pointer flex-wrap items-center justify-between gap-x-2 py-3 text-left font-semibold"
          >
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="size-1.5 -rotate-45 border-r border-b group-data-open:rotate-45"
              />
              {category}
            </span>
            <span className="text-muted tabular-nums">{formatDuration(minutes)} planned</span>
          </CollapsibleTrigger>
          <CollapsiblePanel>
            <ul>
              {Array.from(activities, ([name, duration]) => (
                <li
                  key={name}
                  className="flex flex-wrap justify-between gap-x-3 gap-y-1 pb-3 pl-5 text-muted"
                >
                  <span className="wrap-anywhere">{name}</span>
                  <span>{formatDuration(duration)} planned</span>
                </li>
              ))}
            </ul>
          </CollapsiblePanel>
        </Collapsible>
      ))}
    </section>
  );
}
