# Intent: Weekmargin

Status: agreed for the first version.

## Problem

Work, commuting, sleep, meals, hygiene, chores, and rest already take up much of the week. The time left has to cover more goals and interests than can realistically fit. It should be easy to see how a typical week fits together and adjust it as routines change.

## Proposed outcome

Create a personal planner for one reusable ideal week. The user places each block and can quickly change, duplicate, or remove it. The calendar shows where planned time goes and how much is still free. A good week makes room for essentials, a few chosen goals, some enjoyable activity, and rest.

## Affected users and systems

The first version is for the person planning their own week. A responsive web app opens to the ideal-week calendar on desktop and a daily agenda on phones. Both views support the same edits. The app saves the ideal week and calculates planned-time totals entirely in the browser.

## Decisions

### Build and edit the ideal week

- Start with an empty Monday–Sunday week. Add a named block with a category, weekday, start time, and duration. Place goals, hobbies, travel, and routines directly. Add a buffer block wherever time should be reserved.
- Open a block to change it, duplicate it, or delete it. Save a valid edit to update the ideal week immediately. Cancel to leave the saved week as it was. Confirm before deleting a block.
- If an edit overlaps another block, show the conflicting block and its time. Keep the edit open for correction. The user decides which block to move.
- Keep an overnight block editable as one block. A sleep block from Sunday 23:00 to Monday 07:00 appears on both days and counts for eight hours once.

### Planned time

- Show totals for the saved ideal week by category and activity. Show reserved buffer and unallocated time separately.
- Count the duration of placed blocks in local wall-clock time. A 20-minute French session counts as 20 minutes planned.

## Constraints

- Save one ideal week per browser profile, with no account, backend, or device sync.
- Automatic scheduling, dated weeks and exceptions, day-type labels, goal targets and ranking, hobby suggestions, and drag-and-drop are outside v1.
- Personal schedule sharing, calendar import, activity logging, completed-week history, and overlapping activities during commutes are outside v1.

## Open questions

No open product decisions block the first version. Try building a typical week and editing a few blocks on desktop and phone. Revisit device sync if the user regularly wants to use the same plan on another device. Reusable templates shared by other people are a separate future idea.
