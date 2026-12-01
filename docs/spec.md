# Weekmargin v1: Requirements and design specification

Status: Ready for engineering handoff. Internal brand, security, and UX conformance is unverified.

Product source: [Agreed intent](intent.md). Requirements labeled **FR** describe v1 behavior. Where the intent leaves a technical choice open, the design sections give an implementation default.

## 1. Product outcome and scope

Weekmargin helps one person build and maintain a typical week around commitments, goals, hobbies, and rest. The user places each block on the ideal week, edits it directly as routines change, and sees where planned time goes.

The first release is a responsive, client-side web app with one ideal week per browser profile. Automatic scheduling, dated schedules and exceptions, day-type labels, goal targets and ranking, hobby suggestions, and drag-and-drop are outside v1. Accounts, a data backend, device sync, personal schedule sharing, calendar import, activity logging, completed-week history, and overlapping activities during commutes are also outside v1. A library of reusable templates created by other people is a separate future idea.

## 2. Functional requirements

| ID    | Requirement |
| ----- | ----------- |
| FR-01 | Let the user add a block with an activity name, category, weekday, start time, and duration. Support work, travel, routines, rest, goals, and hobbies as manually placed blocks. |
| FR-02 | Let the user open any block and edit, duplicate, or delete it. A duplicate starts with the original's values and saves as a separate block. Confirm deletion. Provide Save and Cancel for block edits. |
| FR-03 | Save each valid edit directly to the ideal week. If a block overlaps another block, identify the conflict and its time, and keep the editor open with its values intact. The user resolves the overlap before saving. |
| FR-04 | Let the user place a buffer block to reserve a gap. Apply the same overlap rules to buffers. Unoccupied time stays free. |
| FR-05 | Support overnight blocks across day and week boundaries. Show each part on its weekday and open the same editor from either part. |
| FR-06 | Show planned-time totals from the saved week by category and activity. Show buffer and unallocated time separately. Count the duration of each scheduled block once. |
| FR-07 | Start with an empty ideal week on a new browser profile. Restore the saved week after reopening in the same profile. |

## 3. Interaction design

| Surface | Primary flow |
| ------- | ------------ |
| **Ideal week** | Show a Monday–Sunday calendar on desktop and a daily agenda with a weekday selector on phones. Show each block's time and category. Provide an **Add block** action in both layouts and let the user open any block to edit it. Distinguish buffers from unallocated time. |
| **Block editor** | Provide fields for activity, category, weekday, start time, and duration. Allow **Save** and **Cancel**. Offer **Duplicate** and **Delete** on a saved block. Duplicate opens a prefilled editor for a new block so the user can choose another day or time. Delete asks for confirmation. Show conflicts next to the relevant fields, with the conflicting block's name, weekday, and time. |
| **Planned time** | Show category totals for the saved ideal week and let the user expand a category into activities. Show separate totals for buffer and unallocated time. Label all values as planned time. |

Use the Weekmargin name and plain schedule language, such as “French · 60 minutes planned” and “45 minutes unallocated.” Use semantic design tokens for typography, spacing, state, and focus. A text wordmark and accessible system typography are interim defaults. Brand colors, logo assets, and typography require an approved source before they can be described as brand-compliant.

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the public accessibility baseline. Provide keyboard and screen-reader access to the full flow, visible focus, meaningful labels, actionable errors, and text or another non-color cue for every status. Move focus into the block editor when it opens, announce validation errors, and return focus to the initiating control or a nearby control when the editor closes. A narrow or zoomed layout must offer the same actions through the agenda, without horizontal scrolling through a seven-day grid. Test reflow at 320 CSS pixels and use touch targets of about 44 by 44 CSS pixels where practical. Show readable numeric totals alongside any graphical breakdown.

## 4. Data and architecture

Use a static app that separates the interface, week and overlap calculations, stats, and persistence.

| Record | Contents and lifetime |
| ------ | --------------------- |
| **Ideal week** | The single stored plan, with a schema version, saved revision, and its blocks. |
| **Block** | Stable ID, activity name, category, weekday, local wall-clock start, and duration in minutes. A duplicate gets a new ID. Buffer is a category reserved for planned gaps. |
| **Block edit** | In-memory values while the editor is open. A successful save updates the stored week. Cancel discards the edit. |

Use Dexie over IndexedDB behind a small read/write interface. Validate stored records before using or migrating them. Save, duplicate, and delete atomically, checking the saved revision in the same transaction so a stale tab cannot overwrite newer edits. If a transaction fails, keep the last saved week and report the failure. If storage is unavailable or a stored version cannot be read, explain that the week cannot be saved or loaded and avoid silently replacing it.

## 5. Week rules and planned-time accounting

- The template runs Monday through Sunday. Store weekday and local wall-clock time. A block at 18:00 stays at 18:00 through clock changes.
- A block occupies the interval from its start up to, but excluding, its end. Adjacent blocks can share a boundary. Check overlaps against each other saved block, including buffers. Only the block being edited changes on save.
- Split overnight blocks at midnight for display and overlap checking. Wrap the Sunday portion that runs past midnight into Monday. Both parts use the same block identity.
- Use the saved block durations for totals. A nominal week has 168 hours, and unallocated time is the remainder after subtracting every activity and buffer. Sum each block's duration once, including blocks split across the week boundary. Update totals after a successful save or delete.

## 6. Security, privacy, and policy concerns

The security design uses the [OWASP HTML5 Security guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) as a public baseline. Internal conformance has not been verified. This spec is ready to implement, with policy validation still required before describing the product as compliant.

- **Limit exposure.** Store the ideal week in browser storage under the app's origin. Keep plan content out of URLs, network requests, analytics, crash reports, and remote logs. Bundle scripts, styles, and fonts with the app. Avoid runtime third-party services. Request no calendar, location, or other device permissions for v1.
- **Harden the origin.** Serve the hosted app over HTTPS from a dedicated origin, with a restrictive Content Security Policy. Disallow inline script and dynamic code evaluation, cross-origin connections, object embedding, and framing. Render user-entered names as text, validate input and persisted data, and keep dependencies minimal and pinned.
- **Describe persistence accurately.** Tell the user that the plan lives in this browser profile and can be lost when browser data is cleared. Browser storage is accessible to people using the same profile. The app provides neither sign-in nor application-level encryption. A schedule can reveal personal routines, locations, and availability. The app cannot guarantee forensic deletion.

| Concern | Current resolution and what to do if a policy conflicts |
|---|---|
| Internal brand guidelines were unavailable. | Use the interim text treatment and tokenized UI. Review approved brand assets when supplied. If a prescribed color fails a contrast requirement, use an approved accessible variant or ask the brand owner to approve an alternative. Record any unresolved exception. |
| Internal security policies and data classification were unavailable. | Verify that storing personal schedule data in a browser profile is permitted, including on managed work devices. If a policy prohibits it or requires centrally enforced authentication, retention, or encryption, v1's browser-only persistence cannot satisfy that policy as designed. Keep the affected data or deployment out of scope until the owner resolves the conflict or approves a redesign. Moving data to a backend would reopen the agreed product scope. |
| Internal UX standards and the supported-browser matrix were unavailable. | Use the editing flow in this spec and the WCAG 2.2 AA baseline. Confirm the organization-specific component, accessibility, and device requirements before sign-off. Provide keyboard-friendly controls and visible labels for calendar actions. |

No contradiction between two supplied organization policies could be established. The conflicts above are conditional and should be resolved against actual policy text. Confirm brand approval, allowed data handling, and internal UX acceptance with their respective owners before making a conformance claim.

## 7. Engineering acceptance checks

| Check | Expected result |
| ----- | --------------- |
| Build a typical week (FR-01, FR-04). | Start empty. Add work, dinner, travel, sports, and a buffer as separate blocks. Free time stays visible between blocks. |
| Edit, duplicate, and delete (FR-02–FR-03). | Open a French block and duplicate it onto another weekday. Move the duplicate and verify the original retains its time. Cancel an edit and verify the saved block stays as it was. Confirm deletion and verify only the selected block is removed. |
| Resolve an overlap (FR-03–FR-04). | Attempt to overlap work or a buffer. The editor names the conflicting block and its time, retains the entered values, and leaves the saved week intact. Adjust the edit so the blocks touch at an endpoint and save successfully. |
| Check overnight behavior and totals (FR-05–FR-06). | Add sleep from Sunday 23:00 to Monday 07:00. Both parts open the same editor. Reject an overlap on either day and count eight hours once. Category, activity, buffer, and unallocated totals reconcile to 168 hours using nominal time. |
| Reopen and check stale edits (FR-07). | The same browser profile restores the saved week. A fresh profile starts empty. A stale editor in a second tab cannot overwrite a more recent save. Exercise a storage failure and check that the prior week is preserved. |
| Verify accessibility and privacy. | Add, edit, duplicate, and delete blocks and read totals using a keyboard and a screen reader. Test at phone width and with zoom. Inspect network traffic during edits to confirm plan content stays in the browser. |

After automated and manual checks, build a typical week. Change a work or travel block and duplicate an activity on desktop and phone. Verify that only the intended blocks change and the totals reflect those changes.
