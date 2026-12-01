# Weekmargin v1: Requirements and design specification

Status: Ready for engineering handoff. Internal brand, security, and UX conformance is unverified.

Product source: [Agreed intent](intent.md). The interview prototype informed the choice of a calendar-first desktop layout and an agenda-first phone layout. Its sample data and visual styling were exploratory. Requirements labeled **FR** describe v1 behavior. Where the intent leaves a technical choice open, the design sections give an implementation default.

## 1. Product outcome and scope

Weekmargin helps one person plan a realistic week around commitments, goals, and hobbies. The user builds a reusable ideal week, makes one-time changes without losing that baseline, and sees where planned time goes. A good plan puts essentials and a few chosen goals on the calendar, leaves room for enjoyable activities, and keeps any remaining time open.

The first release is a responsive, client-side web app with manual entry and browser storage. There is one personal plan per browser profile. Accounts, a data backend, device sync, personal schedule sharing, calendar import, activity logging, completed-week history, and overlapping activities during commutes are outside v1. A library of reusable templates created by other people is a separate future idea. The user can use the same kind of app on a phone and computer, with a separate plan on each.

## 2. Functional requirements

| ID | Requirement |
|---|---|
| FR-01 | Let the user enter and edit recurring fixed commitments, flexible routines, and optional protected gaps. A fixed block has a start and duration. A flexible block has a duration and one or more eligible time windows. Preserve commitments and routines for work, travel, meals, hygiene, sleep, chores, and rest ahead of goals and hobbies. |
| FR-02 | Let weekdays have different routines and an optional day type, such as office or home office. A block can restrict its placement to a day type and a time window. A one-time edit to a day affects that dated plan only. |
| FR-03 | Let the user link blocks in order and enter the duration of each leg of a routine, including travel. A fixed event can anchor earlier or later flexible blocks. For example, dinner and the trip to sports must fit before a fixed 19:30 start, and the trip home follows sports. If the sequence cannot fit, identify the affected blocks and the constraint the user needs to resolve. |
| FR-04 | Let the user reserve a specific gap as a protected buffer. There is no default daily buffer. Preserve a specified gap during replanning and show a conflict if an exception makes it impossible to preserve. |
| FR-05 | Draft the ideal week from the user's inputs. Let the user adjust it and save it as the reusable baseline. A manual move becomes a preferred placement. Pinning a block fixes its placement until the user unpins or explicitly edits it. |
| FR-06 | Let the user rank goals and set weekly session counts, session lengths, eligible windows, and optional spacing rules such as one session per day. Honor the ranking when goals compete for capacity and show any unmet targets. |
| FR-07 | Reserve configured hobby time and suggest activities from the user's rotation. Let the user pick a different activity and model fixed-time hobbies as commitments. Leave any time beyond the specified routines, buffers, goals, and hobby time unallocated. |
| FR-08 | Let the user add, edit, or remove a dated appointment or change a commitment for one week. In the current week, recalculate only the remaining time. Past and already-started blocks stay in place and continue to count as planned. Favor retaining compatible placements from the current plan and ideal week. |
| FR-09 | Show the proposed changes before applying them. Identify added, moved, removed or deferred blocks, shortfalls, and conflicts. The user resolves collisions between fixed or pinned blocks explicitly. Applying a valid preview changes only the relevant dated plan. Discarding it leaves the saved plan intact. |
| FR-10 | Save ideal-week edits as the basis for future weeks. Offer a separate preview to apply the updated routine to the rest of the current week, retaining its dated exceptions. |
| FR-11 | Show planned-time totals for the saved ideal week and the applied current week. Break totals down by category and activity. Distinguish protected buffer from unallocated time. A scheduled session counts for its scheduled duration without a completion check. |
| FR-12 | Restore the saved ideal week, current plan, and upcoming dated exceptions after reopening the app in the same browser profile. On rollover, form the next current week from the ideal week and its exceptions. Drop completed-week records from active storage on the next successful open or rollover. |

## 3. Interaction design

| Surface | Primary flow |
|---|---|
| **Ideal week** | Add fixed and flexible commitments, set day types and ordered routines, then enter goals and hobby time. Draft the template, inspect shortages or conflicts, adjust placements or pins, and save. Let users start with only the commitments and goals they know. |
| **This week** | On desktop, show a seven-day view with the time and category of each block. On phones, open to today's agenda with a day selector. Provide an edit action on blocks and a clear way to add a dated appointment. Show planned breaks and free time as distinct states. |
| **Review changes** | Show before and after times for moves, distinguish user removals from planner deferrals, and name affected goals or routines. On desktop, keep the full week visible alongside or above the change list. On phones, put the change list before the agenda. Use **Apply to this week** for a valid current-week proposal, show the dates when applying to a future week, and use **Discard** to return to the saved plan. A blocking conflict identifies the blocks and provides an edit path. |
| **Planned time** | Let the user switch between **Ideal week** and **This week**. Show category totals and let the user expand a category into activities. Label values as planned time. If an open hobby block has only a suggestion, count its time under Hobby time. Attribute it to an individual activity when the user explicitly assigns one. |

Use the Weekmargin name and plain schedule language. Prefer neutral, factual copy such as “French · 2 of 3 sessions planned,” “Guitar deferred,” and “45 minutes unallocated.” Use semantic design tokens for typography, spacing, state, and focus. A text wordmark and accessible system typography are interim defaults. Brand colors, logo assets, and typography require an approved source before they can be described as brand-compliant.

Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/) as the public accessibility baseline. Provide keyboard and screen-reader access to the full flow, visible focus, meaningful labels, actionable errors, and text or another non-color cue for every status. Dragging, if added, must have an equivalent edit action. When a review opens, move focus to its heading or first meaningful control and announce changes and blocking errors. Restore focus when the review closes. A narrow or zoomed layout must offer the same actions through the agenda, without horizontal scrolling through a seven-day grid. Test reflow at 320 CSS pixels and use touch targets of about 44 by 44 CSS pixels where practical. Show readable numeric totals alongside any graphical breakdown.

## 4. Data and architecture

Use a static app that separates the interface, scheduling rules, date handling, stats, and persistence. The scheduler takes a plan and an explicit time cutoff and returns a proposal, a list of changes, and diagnostics. Stats are calculated from committed data. Preview generation has no persistence side effects.

| Record | Contents and lifetime |
|---|---|
| **Preferences** | Schema version, configured planning time zone, and current saved revision. Default the time zone to the browser's detected zone on setup. Use the configured zone for the week even when the device travels. |
| **Ideal week** | Day types, recurring block rules and saved placements, ordered links, goal definitions and ranking, optional buffers, and hobby rotation. Use stable IDs so moving a block is distinguishable from deleting and creating one. |
| **Dated exceptions** | One-time appointments, per-date changes or removals, and date-specific pins. Reference a recurring rule or occurrence by ID when editing it. Retain the current and upcoming exceptions. If an ideal-week edit invalidates an exception's reference, surface it for repair in the affected week. |
| **Current plan** | The applied placements and exceptions for the current week, tied to the ideal-week revision they were derived from. Keep earlier placements available for stats and replanning within the week. Persist no archive of completed weeks. |
| **Proposal** | In-memory candidate with its source revision, cutoff, proposed placements, and diagnostics. On apply, check the saved revision and whether any changed block has started since the preview. Require a fresh preview if either check fails. |

Use IndexedDB behind a small read/write interface as the v1 storage default. Use atomic transactions for applying changes and rolling to a new week. Validate stored records before using them or migrating them. If a transaction fails, keep the last saved plan and report the failure. If storage is unavailable or a stored version cannot be read, explain that the plan cannot be saved or loaded and avoid silently replacing it. Revision checks prevent one open tab from overwriting newer edits in another.

Use Monday through Sunday in the configured time zone. Keep recurring rules in local wall time so an 18:00 routine remains at 18:00 after a clock change. Resolve dated placements to actual instants and validate ambiguous or nonexistent local times instead of silently shifting a fixed commitment. Allow overnight blocks such as sleep, splitting their display and stats at the day or week boundary while retaining the original block identity.

## 5. Scheduling behavior

1. **Determine the base and cutoff.** An ideal-week draft starts from its rules. A dated proposal starts from the applied plan, or from the ideal week for a future week, and incorporates the relevant exceptions. Preserve the current week's snapshot before changing the template. When the user explicitly applies a revised template to the current week, keep elapsed and already-started placements from that snapshot and take the updated recurring rules only for the remaining time. Keep that week's dated exceptions and pins. The current-week cutoff is the present time. A future week has no elapsed blocks.
2. **Reserve immovable time.** Freeze elapsed and already-started blocks. Place fixed commitments, pinned blocks, and protected gaps. Compare intervals as start-inclusive and end-exclusive, so one block can start when another ends. Report overlaps between immovable blocks rather than applying a conflicting plan.
3. **Fit essential routines and ordered blocks.** Place flexible essentials within their windows. Preserve ordered links and explicit travel durations. A fixed anchor can constrain slots both before and after it. Surface missing time or broken links as conflicts with an edit path. Travel durations come from user input.
4. **Allocate goals and hobby time.** Maximize the placed sessions for each goal in priority order, subject to eligibility and spacing. Compare placements using the entire remaining week. For example, if French can go on Tuesday or Friday and a lower-ranked activity can only go on Tuesday, keep Tuesday for that activity when Friday still meets the French target and all higher priorities. Next, fit the configured hobby blocks. Choose suggestions with a deterministic week-based rotation so it works without historical records. Keep any other capacity unallocated.
5. **Minimize disruption and explain the result.** Among plans that satisfy the same priorities and place the same amount of required hobby time, prefer fewer moved blocks, then smaller shifts from applied or preferred times. Use stable tie-breaking. Report each unmet goal in sessions or minutes and name any deferred activity. A valid proposal with goal or hobby shortfalls can be applied. Fixed conflicts and unsatisfied required routines must be resolved first.

An interval-based search with backtracking and pruning is a reasonable starting approach. Include existing preferred placements among the candidates. Use a time or work budget to keep the interface responsive. If the planner stops before exhausting the search, distinguish “could not find a fit” from a proven conflict. A timed-out search must never return an invalid schedule or claim optimality. Use practical fixtures, including the city-day routine, to benchmark the scheduler before setting release-specific latency targets.

For stats, count minutes that intersect the selected week and use each block's category once. The dated week uses actual elapsed duration, including daylight-saving changes. The ideal-week totals use nominal wall time. Every minute of a valid plan is either allocated to a single activity, reserved as buffer, or unallocated. Deferred blocks and suggestions alone add no time. A proposal leaves the current-week totals intact until it is applied.

## 6. Security, privacy, and policy concerns

The security design uses the [OWASP HTML5 Security guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html) as a public baseline. Internal conformance has not been verified. This spec is ready to implement, with policy validation still required before describing the product as compliant.

- **Limit exposure.** Store plans in browser storage under the app's origin. Keep plan content out of URLs, network requests, analytics, crash reports, and remote logs. Bundle scripts, styles, and fonts with the app. Avoid runtime third-party services. Request no calendar, location, or other device permissions for v1.
- **Harden the origin.** Serve the hosted app over HTTPS from a dedicated origin, with a restrictive Content Security Policy. Disallow inline script and dynamic code evaluation, cross-origin connections, object embedding, and framing. Render user-entered names as text, validate input and persisted data, and keep dependencies minimal and pinned.
- **Describe persistence accurately.** Tell the user that the plan lives in this browser profile and can be lost when browser data is cleared. Local storage does not provide sign-in, application-level encryption, or separation from another person using the same profile. A schedule can reveal personal routines, locations, and availability. The app cannot guarantee forensic deletion or erase rolled-over data while it is closed.

| Concern | Current resolution and what to do if a policy conflicts |
|---|---|
| Internal brand guidelines were unavailable. | Use the interim text treatment and tokenized UI. Review approved brand assets when supplied. If a prescribed color fails a contrast requirement, use an approved accessible variant or ask the brand owner to approve an alternative. Record any unresolved exception. |
| Internal security policies and data classification were unavailable. | Verify that storing personal schedule data in a browser profile is permitted, including on managed work devices. If a policy prohibits it or requires centrally enforced authentication, retention, or encryption, v1's browser-only persistence cannot satisfy that policy as designed. Keep the affected data or deployment out of scope until the owner resolves the conflict or approves a redesign. Moving data to a backend would reopen the agreed product scope. |
| Internal UX standards and the supported-browser matrix were unavailable. | Use the agreed prototype flow and WCAG 2.2 AA baseline. Confirm the organization-specific component, accessibility, and device requirements before sign-off. A calendar interaction that depends on dragging or color needs an equivalent keyboard-friendly control and visible label. |

No contradiction between two supplied organization policies could be established. The conflicts above are conditional and should be resolved against actual policy text. Confirm brand approval, allowed data handling, and internal UX acceptance with their respective owners before making a conformance claim.

## 7. Engineering acceptance checks

| Check | Expected result |
|---|---|
| Build an ideal week with office and home-office days (FR-01–05). | Reserve essential time and an explicitly entered gap. Place dinner and the manually timed trip before fixed sports, then schedule the commute home. Place office-only activities on eligible days. Draft, adjust, pin, and save. |
| Compete for limited time (FR-06–07). | Schedule three French sessions on separate eligible days where possible. If French and guitar can trade slots to both fit, preserve both. If only one slot can fit and French ranks higher, allocate it to French and report the guitar shortfall. Leave spare time open. |
| Add a conflicting but movable appointment (FR-08–09). | A dentist visit shows the moved French session and deferred guitar block before apply. Discard preserves the saved week. Apply preserves the ideal week and blocks already in progress or in the past. Check both desktop and phone layouts. |
| Exercise fixed and ordered conflicts (FR-03–04, FR-09). | Overlap the appointment with work or a pin, or make dinner and travel too long for the sports start. Show the conflict and keep the saved plan intact. Apply only after resolving it. An explicit buffer cannot silently disappear. |
| Update the ideal week midweek (FR-10). | Saving new work hours affects future weeks. Opting in for this week previews the remaining time around existing appointments. An exception whose source was removed is reported, not silently discarded. |
| Check planned-time accounting (FR-11). | Applied changes update this week's totals while the ideal week's totals stay stable. Category and activity totals reconcile without double counting. Verify a buffer, unallocated time, an overnight block, and a week containing a clock change. |
| Reopen and roll over (FR-12). | The same browser restores the plan. A new week includes its upcoming exceptions and no completed-week archive. A new profile starts empty. A stale proposal from a second tab cannot overwrite a more recent save. |
| Verify accessibility, privacy, and failure states. | Complete setup, appointment review, and stats using keyboard and a screen reader. Test at phone width, with zoom, and with an alternate input to any drag action. Exercise persistence failure and inspect network traffic during edits to confirm plan content stays in the browser. |

After automated and manual checks, try one real week that includes a city day and a one-time change. The user should be able to tell what moved or no longer fits before applying the change, then see the updated planned-time totals. Revisit device sync only if using the same plan from another device becomes a regular need.
