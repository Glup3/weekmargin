import { useEffect, useRef, useState } from "react";
import { BlockEditor } from "./components/BlockEditor";
import type { EditorSession } from "./components/BlockEditor";
import { DayAgenda } from "./components/DayAgenda";
import { PlannedTime } from "./components/PlannedTime";
import { WeekCalendar } from "./components/WeekCalendar";
import { splitBlock, WEEKDAYS, weekSegments } from "./core/ideal-week";
import type { IdealWeek, Segment, WeekChange } from "./core/ideal-week";
import { createIdealWeekStore } from "./storage/ideal-week-store";
import type { IdealWeekStore } from "./storage/ideal-week-store";

const defaultStore = createIdealWeekStore();

export function App({ store = defaultStore }: { store?: IdealWeekStore }) {
  const [week, setWeek] = useState<IdealWeek | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [day, setDay] = useState(0);
  const [session, setSession] = useState<EditorSession | null>(null);
  const [notice, setNotice] = useState("");
  const addButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    void store.load().then(
      (saved) => {
        if (active) setWeek(saved);
      },
      () => {
        if (active) setLoadFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [store, loadAttempt]);

  function add(weekday: number, trigger: HTMLButtonElement) {
    setNotice("");
    setSession({ weekday, trigger });
  }

  function open(segment: Segment, trigger: HTMLButtonElement) {
    setNotice("");
    setSession({ weekday: segment.weekday, block: segment.block, trigger });
  }

  async function commit(change: WeekChange) {
    if (!week) throw new Error("The week is unavailable.");
    const saved = await store.commit(week.revision, change);
    setWeek(saved);
    if (change.kind === "add") setDay(change.block.weekday);
    if (change.kind === "edit" && !splitBlock(change.block).some((part) => part.weekday === day)) {
      setDay(change.block.weekday);
    }
    setNotice(change.kind === "delete" ? "Block deleted." : "Block saved.");
  }

  async function reload() {
    const saved = await store.load();
    setWeek(saved);
    return saved;
  }

  const days = WEEKDAYS.map<Segment[]>(() => []);
  if (week) {
    for (const segment of weekSegments(week.blocks)) days[segment.weekday].push(segment);
  }

  return (
    <div className="app-shell">
      <header className="site-header">
        <span className="wordmark">Weekmargin</span>
      </header>
      <main>
        <div className="week-heading">
          <h1>Ideal week</h1>
          {week && (
            <button
              type="button"
              className="button button-primary"
              aria-haspopup="dialog"
              ref={addButton}
              onClick={(event) => add(day, event.currentTarget)}
            >
              <span aria-hidden="true">+</span> Add block
            </button>
          )}
        </div>
        <p role="status" className="week-notice">
          {notice}
        </p>
        {week ? (
          <>
            {week.blocks.length === 0 && (
              <p className="empty-week">Your week is empty. Add a block to start planning.</p>
            )}
            <WeekCalendar days={days} onAdd={add} onOpen={open} />
            <DayAgenda day={day} segments={days[day]} onDayChange={setDay} onOpen={open} />
            <PlannedTime blocks={week.blocks} />
          </>
        ) : loadFailed ? (
          <div className="load-panel">
            <p role="alert">
              Your ideal week could not be loaded. Check that browser storage is available and try
              again.
            </p>
            <button
              type="button"
              className="button"
              onClick={() => {
                setLoadFailed(false);
                setLoadAttempt((attempt) => attempt + 1);
              }}
            >
              Try loading again
            </button>
          </div>
        ) : (
          <p role="status">Loading your ideal week…</p>
        )}
      </main>
      <footer className="site-footer">
        Your plan is saved in this browser profile. Clearing browser data can remove it.
      </footer>
      <BlockEditor
        session={session}
        fallbackFocus={() => addButton.current}
        onClose={() => setSession(null)}
        onCommit={commit}
        onReload={reload}
      />
    </div>
  );
}
