# Intent: Weekmargin

Status: agreed for the first version.

## Problem

Work, commuting, sleep, meals, hygiene, chores, and rest already take up much of the week. The time left has to cover more goals and interests than can realistically fit. Office and home-office days have different constraints, and a one-time appointment can disrupt a schedule that usually works.

## Proposed outcome

Create a personal planner built around one reusable ideal week. It drafts a realistic schedule from the user's commitments and priorities, lets the user adjust individual weeks when plans change, and shows where planned time goes. A good week makes room for a few chosen goals, some enjoyable activity, and free time. Other interests can wait without becoming overdue.

## Affected users and systems

The first version is for the person planning their own week. A responsive web app opens to the weekly calendar on desktop and the daily agenda on phones. Both views support reviewing and applying changes to the current plan. Scheduling and stats run entirely in the browser, and each browser keeps its own copy of the plan.

## Decisions

### The ideal week

- Enter recurring commitments and time windows manually. Reserve time for essentials and rest before allocating time to goals and hobbies. A commitment can have a fixed start or a duration that fits within a window.
- Use different routines on different weekdays, including office and home-office days. Activities can require a particular type of day and have their own time window.
- Let the user link blocks in order and set the duration of each, with fixed times where needed. A city day can include work, dinner with parents, sports, and travel in one routine. Enter the duration of each travel leg manually and count it as commuting time.
- Protect specific gaps when requested, such as 20 minutes after getting home. Buffers are optional, with no mandatory daily allowance.
- Draft the ideal week from the user's inputs, then let the user adjust it before saving. A manually moved block is a preference unless the user pins it.

### Goals and hobbies

- Rank goals and give each a weekly target, a session length, and optional timing or spacing rules. For example, plan three 20-minute French sessions on different days within the user's available windows.
- If goals compete for the same slot, follow the user's ranking and show any target that could not be met. Keep essential routines and protected gaps ahead of flexible goals and hobbies.
- Reserve hobby time and suggest activities in rotation. The user can choose what to do on the day. Hobbies with fixed times, such as a weekly class, get their own blocks. Leave any remaining time open.

### Changes to a specific week

- Add one-time appointments and edit existing commitments manually. Recalculate from the current time through the end of the week. Earlier blocks stay as planned and still count toward planned totals.
- Keep the revised week as close to the ideal week as possible. Move flexible blocks when needed, preserve pinned and fixed blocks, and defer lower priorities when time runs out. If two fixed commitments clash or an ordered routine cannot fit, show the conflict for the user to resolve.
- Show what would be added, moved, or deferred, along with any shortfalls, before the user applies the changes. A change to a particular week leaves the ideal week intact.
- Apply edits to the ideal week to future weeks. Offer a separate preview if the user wants to apply the updated routine to the rest of the current week, taking its existing exceptions into account.

### Planned time

- Show totals for the ideal week and the current week as applied. Break them down by category and activity, with buffer and unallocated time shown separately.
- Measure scheduled time. A 20-minute French session counts as 20 minutes planned without asking whether it happened.

## Constraints

- Save the ideal week, current plan, and upcoming exceptions in browser storage. The first version has no account, backend, or device sync.
- Keep personal schedule sharing, calendar import, activity logging, completed-week history, and overlapping activities during commutes outside the first version.

## Open questions

No open product decisions block the first version. Try it with a real week, including a city day and a one-time change. Revisit device sync if the user regularly wants to check or edit the same plan away from their private laptop. Reusable templates that people can create and use are a separate future idea.
