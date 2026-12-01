import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@ui-sdk/react/dialog";
import { useLayoutEffect, useRef, useState } from "react";
import type { FormEvent, RefObject } from "react";
import {
  CATEGORIES,
  formatRange,
  formatTime,
  InvalidWeekError,
  MAX_ACTIVITY_LENGTH,
  OverlapError,
  parseTime,
  WEEK_MINUTES,
  WEEKDAYS,
} from "../core/ideal-week";
import type { Block, Category, IdealWeek, WeekChange } from "../core/ideal-week";
import { StaleWeekError } from "../storage/ideal-week-store";

export type EditorSession = {
  weekday: number;
  block?: Block;
  trigger: HTMLButtonElement;
};

type EditorProps = {
  session: EditorSession | null;
  fallbackFocus: () => HTMLButtonElement | null;
  onClose: () => void;
  onCommit: (change: WeekChange) => Promise<void>;
  onReload: () => Promise<IdealWeek>;
};

export function BlockEditor({ session, fallbackFocus, onClose, onCommit, onReload }: EditorProps) {
  const operation = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (session) trigger.current = session.trigger;
  }, [session]);

  return (
    <Dialog
      open={session !== null}
      closeOnOutsidePress={false}
      onOpenChange={(open, details) => {
        if (operation.current) details.cancel();
        else if (!open) onClose();
      }}
    >
      <DialogContent
        className="block-editor"
        initialFocus="#block-activity"
        finalFocus={() =>
          trigger.current?.getClientRects().length ? trigger.current : fallbackFocus()
        }
      >
        {session && (
          <EditorForm
            session={session}
            operation={operation}
            onClose={onClose}
            onCommit={onCommit}
            onReload={onReload}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}

type Draft = {
  activity: string;
  category: Category;
  weekday: number;
  time: string;
  duration: string;
};

function draftFrom(weekday: number, block?: Block): Draft {
  return {
    activity: block?.activity ?? "",
    category: block?.category ?? "Routine",
    weekday: block?.weekday ?? weekday,
    time: formatTime(block?.start ?? 9 * 60),
    duration: String(block?.duration ?? 60),
  };
}

function sameBlock(previous: Block, current: Block | undefined): boolean {
  return (
    current?.id === previous.id &&
    current.activity === previous.activity &&
    current.category === previous.category &&
    current.weekday === previous.weekday &&
    current.start === previous.start &&
    current.duration === previous.duration
  );
}

type Issue = { message: string; field?: "activity" | "time" | "duration" };
type Recovery = "stale" | "changed" | null;

function EditorForm({
  session,
  operation,
  onClose,
  onCommit,
  onReload,
}: Pick<EditorProps, "onClose" | "onCommit" | "onReload"> & {
  session: EditorSession;
  operation: RefObject<boolean>;
}) {
  const [block, setBlock] = useState(session.block);
  const [mode, setMode] = useState<"edit" | "add" | "duplicate">(block ? "edit" : "add");
  const [draft, setDraft] = useState(() => draftFrom(session.weekday, block));
  const [confirming, setConfirming] = useState(false);
  const [recovery, setRecovery] = useState<Recovery>(null);
  const [issue, setIssue] = useState<Issue | null>(null);
  const [pending, setPending] = useState(false);
  const activityInput = useRef<HTMLInputElement>(null);
  const keepBlock = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const restoreAfterConfirm = useRef<"activity" | "delete" | null>(null);
  const recoveryButton = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    if (confirming) keepBlock.current?.focus();
    else if (restoreAfterConfirm.current) {
      const destination = restoreAfterConfirm.current === "delete" ? deleteButton : activityInput;
      restoreAfterConfirm.current = null;
      destination.current?.focus();
    }
  }, [confirming]);

  useLayoutEffect(() => {
    if (mode === "duplicate") activityInput.current?.focus();
  }, [mode]);

  useLayoutEffect(() => {
    if (recovery) recoveryButton.current?.focus();
  }, [recovery, confirming]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (issue?.field) setIssue(null);
  }

  async function commit(change: WeekChange) {
    if (operation.current || recovery) return;
    operation.current = true;
    setPending(true);
    setIssue(null);
    try {
      await onCommit(change);
      onClose();
    } catch (error) {
      if (error instanceof OverlapError) {
        const { block: other, weekday, start, end } = error.conflict;
        setIssue({
          field: "time",
          message: `Overlaps ${other.activity} on ${WEEKDAYS[weekday]}, ${formatRange(start, end)}. Choose another day, start time, or duration.`,
        });
      } else if (error instanceof StaleWeekError) {
        setRecovery("stale");
        setIssue({
          message: "The saved week changed. Load the latest week to continue with your draft.",
        });
      } else {
        setIssue({
          message:
            error instanceof InvalidWeekError
              ? "The saved week could not be read. Your draft is still here."
              : "Could not save your change. Your draft is still here. Try again.",
        });
      }
    } finally {
      operation.current = false;
      setPending(false);
    }
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (operation.current || recovery) return;
    const activity = draft.activity.trim();
    const start = parseTime(draft.time);
    const duration = Number(draft.duration);
    if (!activity) {
      setIssue({ field: "activity", message: "Enter an activity name." });
      activityInput.current?.focus();
    } else if (!Number.isInteger(start)) {
      setIssue({ field: "time", message: "Enter a start time." });
    } else if (!Number.isInteger(duration) || duration < 1 || duration > WEEK_MINUTES) {
      setIssue({ field: "duration", message: "Enter a duration from 1 to 10,080 whole minutes." });
    } else {
      void commit({
        kind: block ? "edit" : "add",
        block: {
          id: block?.id ?? crypto.randomUUID(),
          activity,
          category: draft.category,
          weekday: draft.weekday,
          start,
          duration,
        },
      });
    }
  }

  async function reload() {
    if (operation.current) return;
    operation.current = true;
    setPending(true);
    try {
      const latest = await onReload();
      const changed =
        block &&
        !sameBlock(
          block,
          latest.blocks.find(({ id }) => id === block.id),
        );
      setRecovery(changed ? "changed" : null);
      if (confirming && !changed) restoreAfterConfirm.current = "activity";
      setConfirming(false);
      if (changed) {
        setIssue({
          message:
            "The saved block was changed or removed. Keep your draft as a new block or cancel to review the latest week.",
        });
      } else {
        setIssue({ message: "Latest week loaded. Review your draft before saving." });
        activityInput.current?.focus();
      }
    } catch {
      setIssue({
        message: "Could not load the latest week. Your draft is still here. Try loading it again.",
      });
    } finally {
      operation.current = false;
      setPending(false);
    }
  }

  function duplicate() {
    if (!block || operation.current) return;
    setDraft(draftFrom(block.weekday, block));
    setBlock(undefined);
    setMode("duplicate");
    setIssue(null);
  }

  function keepDraft() {
    setBlock(undefined);
    setMode("duplicate");
    setRecovery(null);
    setIssue(null);
  }

  function cancel() {
    if (!operation.current) onClose();
  }

  const title = confirming
    ? "Delete block?"
    : { add: "Add block", edit: "Edit block", duplicate: "Duplicate block" }[mode];
  const fieldError = (field: Issue["field"]) =>
    issue?.field === field ? { "aria-invalid": true, "aria-describedby": "editor-error" } : {};

  const reloadButton = recovery === "stale" && (
    <button
      type="button"
      className="button"
      ref={recoveryButton}
      aria-disabled={pending}
      onClick={() => void reload()}
    >
      Load latest week
    </button>
  );

  return (
    <>
      <DialogTitle>{title}</DialogTitle>
      {confirming && block ? (
        <>
          <DialogDescription className="editor-description">
            Remove <strong>{block.activity}</strong> from your ideal week?
          </DialogDescription>
          <p role="alert" className="editor-message">
            {issue?.message}
          </p>
          <div className="editor-actions">
            {reloadButton}
            <button
              type="button"
              className="button"
              ref={keepBlock}
              aria-disabled={pending}
              onClick={() => {
                if (operation.current) return;
                if (!recovery) restoreAfterConfirm.current = "delete";
                setConfirming(false);
                if (!recovery) setIssue(null);
              }}
            >
              Keep block
            </button>
            <button
              type="button"
              className="button button-danger"
              aria-disabled={pending || Boolean(recovery)}
              onClick={() => void commit({ kind: "delete", id: block.id })}
            >
              Delete block
            </button>
          </div>
        </>
      ) : (
        <>
          {mode === "duplicate" && (
            <DialogDescription className="editor-description">
              Choose a day or time for the new block.
            </DialogDescription>
          )}
          <form onSubmit={save} autoComplete="off" noValidate className="editor-form">
            <div className="editor-field">
              <label htmlFor="block-activity">Activity</label>
              <input
                id="block-activity"
                ref={activityInput}
                required
                maxLength={MAX_ACTIVITY_LENGTH}
                value={draft.activity}
                readOnly={pending}
                onChange={(event) => update("activity", event.target.value)}
                {...fieldError("activity")}
              />
            </div>
            <div className="editor-fields">
              <div className="editor-field">
                <label htmlFor="block-category">Category</label>
                <select
                  id="block-category"
                  value={draft.category}
                  disabled={pending}
                  onChange={(event) => update("category", event.target.value as Category)}
                >
                  {CATEGORIES.map((category) => (
                    <option key={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div className="editor-field">
                <label htmlFor="block-weekday">Weekday</label>
                <select
                  id="block-weekday"
                  value={draft.weekday}
                  disabled={pending}
                  onChange={(event) => update("weekday", Number(event.target.value))}
                >
                  {WEEKDAYS.map((day, value) => (
                    <option value={value} key={day}>
                      {day}
                    </option>
                  ))}
                </select>
              </div>
              <div className="editor-field">
                <label htmlFor="block-time">Start time</label>
                <input
                  id="block-time"
                  type="time"
                  required
                  value={draft.time}
                  readOnly={pending}
                  onChange={(event) => update("time", event.target.value)}
                  {...fieldError("time")}
                />
              </div>
              <div className="editor-field">
                <label htmlFor="block-duration">Duration (minutes)</label>
                <input
                  id="block-duration"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={WEEK_MINUTES}
                  required
                  value={draft.duration}
                  readOnly={pending}
                  onChange={(event) => update("duration", event.target.value)}
                  {...fieldError("duration")}
                />
              </div>
            </div>
            <p id="editor-error" role="alert" className="editor-message">
              {issue?.message}
            </p>
            {reloadButton}
            {recovery === "changed" && (
              <button type="button" className="button" ref={recoveryButton} onClick={keepDraft}>
                Keep draft as new block
              </button>
            )}
            <div className="editor-actions">
              {block && !recovery && (
                <div className="editor-secondary">
                  <button
                    type="button"
                    className="button button-quiet"
                    aria-disabled={pending}
                    onClick={duplicate}
                  >
                    Duplicate
                  </button>
                  <button
                    type="button"
                    className="button button-quiet"
                    aria-disabled={pending}
                    ref={deleteButton}
                    onClick={() => {
                      if (operation.current) return;
                      setIssue(null);
                      setConfirming(true);
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
              <button type="button" className="button" aria-disabled={pending} onClick={cancel}>
                Cancel
              </button>
              <button
                type="submit"
                className="button button-primary"
                aria-disabled={pending || Boolean(recovery)}
              >
                Save
              </button>
            </div>
          </form>
        </>
      )}
    </>
  );
}
