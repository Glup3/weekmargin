# Plan: Weekmargin MVP (from intent.md 2026-12-01)

Replace the scaffold placeholder with a functional ideal-week planner. A new browser profile starts with an empty Monday–Sunday week. The user places and edits blocks, sees where planned time goes, and can reopen the same saved week. [Intent](../intent.md) · [v1 spec](../spec.md)

## Files that change

- Agent guidance — create or update `AGENTS.md` with the ui-sdk workflow.
- App — update `src/App.tsx`, `src/styles.css`, and `README.md`. Add `src/components/WeekCalendar.tsx`, `src/components/DayAgenda.tsx`, `src/components/BlockEditor.tsx`, and `src/components/PlannedTime.tsx`.
- Week logic and storage — add `src/core/ideal-week.ts`, `src/core/planned-time.ts`, and `src/storage/ideal-week-store.ts`. Update `package.json` and `pnpm-lock.yaml` to make Dexie a runtime dependency.
- Tests — add `src/core/ideal-week.test.ts` and `src/core/planned-time.test.ts`. Update `tests/app.browser.test.tsx`, `tests/dexie.browser.test.ts`, and `tests/fixtures/dexie.ts` to exercise the planner and its real storage layer.

## Order of work

1. Define the ideal-week record and the block fields in TypeScript. Use stable IDs, weekday, local start minute, and duration. Add pure helpers for validating inputs, splitting blocks at midnight, wrapping Sunday into Monday, and identifying overlaps. Treat an end time equal to the next block's start as valid. [Week rules](../spec.md#5-week-rules-and-planned-time-accounting)
2. Store one versioned ideal-week record in Dexie. Validate loaded data and distinguish an empty profile from a read failure. In one transaction, check the saved revision, validate the change against the latest week, and commit an add, edit, duplicate, or delete. On failure, preserve the saved week and keep the user's unsaved input available for recovery. [Data and architecture](../spec.md#4-data-and-architecture)
3. Before UI implementation, add a note to `AGENTS.md`, creating it if needed. Before using ui-sdk, follow the ui-sdk skill if installed and read `node_modules/@ui-sdk/react/docs/llms.txt`. To build a new component, also search `node_modules/@ui-sdk/react/docs/core.md` by heading and read `rendering.md` next to it. If the agent supports skills, run `npx skills@latest add vercel-labs/ui --skill ui-sdk`. [ui-sdk React guide](https://ui-sdk.dev/docs/react)
4. Build the Monday–Sunday calendar and the narrow-screen agenda from the same saved week. Use the existing React, Tailwind CSS, and ui-sdk setup. Let users add from either view and open any block in a shared editor. Provide Save, Cancel, a prefilled Duplicate action, and confirmed Delete. For overlaps, show the conflicting block's name, weekday, and time, and leave the editor open for correction. [Interaction design](../spec.md#3-interaction-design)
5. Add Planned time with expandable category totals, activity totals, and separate values for buffer and unallocated time. Compute from saved blocks and refresh after a successful edit or delete. Keep the planner at the existing root URL and document the editing flow and browser-local storage in the README.
6. Run the existing pnpm and GitHub Actions checks. Smoke-test the static production build on desktop and at 320 CSS pixels, including keyboard editing, reload, and local-only data handling. [Engineering acceptance checks](../spec.md#7-engineering-acceptance-checks)

## Risks

- Overnight blocks appear on multiple days with one stored identity. Use the same split logic for rendering and overlap checks, and use stored durations for totals. Keep week calculations independent of actual dates and clock changes.
- Two tabs can attempt to save the same revision. Reject stale writes atomically, explain how to load the newer week, and preserve the rejected edit while the editor is open. An unreadable record must never look like a fresh, writable week.
- The desktop calendar can hide controls or values at narrow widths. Give the agenda the same editing actions and show status in text as well as color. Verify calendar positioning and dialog behavior against the documented Content Security Policy. [Security and privacy](../spec.md#6-security-privacy-and-policy-concerns)

## Proof

- Unit tests cover adjacent intervals, overlaps with activities and buffers, overnight segments, Sunday-to-Monday wrap, duplicates as separate blocks, and reconciliation of activity, buffer, and unallocated time to 168 hours.
- Chromium tests start empty and exercise add, edit, duplicate, cancel, conflict correction, and confirmed delete. Both portions of Sunday 23:00–Monday 07:00 open the same block, and Planned time counts eight hours once.
- The production storage layer restores the saved plan after reload, keeps a fresh profile empty, rejects a stale write from a second tab, and preserves the previous week after a failed write.
- `pnpm run check`, `pnpm test`, and `pnpm run build` pass. In the static build, complete an edit on desktop and at 320 CSS pixels, verify keyboard and screen-reader access, and check that block data stays out of URLs and network requests.
