import type { Block } from "../core/ideal-week";
import { formatDuration, plannedTime } from "../core/planned-time";

export function PlannedTime({ blocks }: { blocks: readonly Block[] }) {
  const totals = plannedTime(blocks);
  return (
    <section className="planned-panel" aria-labelledby="planned-title">
      <div className="planned-heading">
        <h2 id="planned-title">Planned time</h2>
        <p>168 hours in your ideal week</p>
      </div>
      <dl className="planned-summary">
        <div>
          <dt>Activities planned</dt>
          <dd>{formatDuration(totals.activity)}</dd>
        </div>
        <div>
          <dt>Buffer planned</dt>
          <dd>{formatDuration(totals.buffer)}</dd>
        </div>
        <div>
          <dt>Unallocated</dt>
          <dd>{formatDuration(totals.unallocated)}</dd>
        </div>
      </dl>
      {totals.categories.map(({ category, minutes, activities }) => (
        <details key={category} className="planned-category">
          <summary>
            <span>{category}</span>
            <span>{formatDuration(minutes)} planned</span>
          </summary>
          <ul>
            {Array.from(activities, ([name, duration]) => (
              <li key={name}>
                <span>{name}</span>
                <span>{formatDuration(duration)} planned</span>
              </li>
            ))}
          </ul>
        </details>
      ))}
    </section>
  );
}
