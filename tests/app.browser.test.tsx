import { createAgent } from "@ui-sdk/react/agent";
import Dexie from "dexie";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser/context";
import { App } from "../src/App";
import { createIdealWeekStore } from "../src/storage/ideal-week-store";
import "../src/styles.css";

function mountPlanner(database = `weekmargin-test-${crypto.randomUUID()}`) {
  const store = createIdealWeekStore(database);
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <StrictMode>
      <App store={store} />
    </StrictMode>,
  );
  return {
    container,
    store,
    database,
    async close() {
      root.unmount();
      container.remove();
      store.close();
      await Dexie.delete(database);
    },
  };
}

const addBlock = page.getByRole("button", { name: "Add block", exact: true });
const selectDay = page.getByRole("combobox", { name: "Agenda day" });
const editor = page.getByRole("dialog");
const activity = editor.getByRole("textbox", { name: "Activity" });
const weekday = editor.getByRole("combobox", { name: "Weekday" });
const category = editor.getByRole("combobox", { name: "Category" });
const time = editor.getByLabelText("Start time");
const duration = editor.getByRole("spinbutton", { name: "Duration (minutes)" });
const save = editor.getByRole("button", { name: "Save", exact: true });
const planned = page.getByRole("region", { name: "Planned time" });

async function choose(control: typeof selectDay, name: string) {
  await control.click();
  await page.getByRole("option", { name, exact: true }).click();
}

it("edits a week on desktop with named controls, keyboard focus, overlap correction, and deletion", async () => {
  await page.viewport(1280, 900);
  const app = mountPlanner();
  try {
    await expect
      .element(page.getByText("Your week is empty. Add a block to start planning."))
      .toBeVisible();
    await expect.element(planned.getByText("168 hours", { exact: true })).toBeVisible();
    await userEvent.tab();
    await expect.element(addBlock).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(editor).toHaveAccessibleName("Add block");
    await expect.element(activity).toHaveFocus();
    await save.click();
    await expect.element(editor.getByRole("alert")).toHaveTextContent("Enter an activity name.");
    await activity.fill("French");
    category.element().focus();
    await userEvent.keyboard("{Enter}");
    await expect.element(page.getByRole("listbox")).toBeVisible();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    await expect.element(category).toHaveTextContent("Goal");
    await expect.element(category).toHaveFocus();
    await duration.fill("20");
    await save.click();

    const french = page.getByRole("button", { name: "French, Goal, Monday 09:00–09:20" });
    await expect.element(french).toBeVisible();
    await expect.element(addBlock).toHaveFocus();
    await french.click();
    await expect.element(editor).toHaveAccessibleName("Edit block");
    await activity.fill("Discard this");
    await userEvent.keyboard("{Escape}");
    await expect.element(french).toHaveFocus();
    await french.click();

    await editor.getByRole("button", { name: "Duplicate" }).click();
    await expect.element(editor).toHaveAccessibleName("Duplicate block");
    await expect.element(activity).toHaveValue("French");
    await expect.element(category).toHaveTextContent("Goal");
    await save.click();
    await expect
      .element(editor.getByRole("alert"))
      .toHaveTextContent(
        "Overlaps French on Monday, 09:00–09:20. Choose another day, start time, or duration.",
      );
    await expect.element(activity).toHaveValue("French");
    await choose(weekday, "Tuesday");
    await save.click();

    const copy = page.getByRole("button", { name: "French, Goal, Tuesday 09:00–09:20" });
    await copy.click();
    await time.fill("10:00");
    await save.click();
    await expect.element(addBlock).toHaveFocus();
    const moved = page.getByRole("button", { name: "French, Goal, Tuesday 10:00–10:20" });
    await expect.element(french).toBeVisible();
    await expect.element(planned.getByText("40 minutes", { exact: true })).toBeVisible();
    const breakdown = planned.getByRole("button", { name: "Goal, 40 minutes planned" });
    await expect.element(breakdown).toHaveAttribute("aria-expanded", "false");
    breakdown.element().focus();
    await expect.element(breakdown).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(breakdown).toHaveAttribute("aria-expanded", "true");
    await expect.element(planned.getByText("French", { exact: true })).toBeVisible();

    await moved.click();
    await editor.getByRole("button", { name: "Delete", exact: true }).click();
    await expect.element(editor).toHaveAccessibleName("Delete block?");
    const keep = editor.getByRole("button", { name: "Keep block" });
    await expect.element(keep).toHaveFocus();
    await keep.click();
    await expect.element(editor.getByRole("button", { name: "Delete", exact: true })).toHaveFocus();
    await editor.getByRole("button", { name: "Delete", exact: true }).click();
    await editor.getByRole("button", { name: "Delete block", exact: true }).click();
    await expect.poll(() => moved.query()).toBeNull();
    await expect.element(french).toBeVisible();
    await expect.element(addBlock).toHaveFocus();
    await expect.element(planned.getByText("20 minutes", { exact: true })).toBeVisible();
  } finally {
    await app.close();
  }
});

it("uses the agenda at 320 pixels and edits either portion of an overnight block", async () => {
  await page.viewport(320, 740);
  const app = mountPlanner();
  try {
    await choose(selectDay, "Sunday");
    await addBlock.click();
    await expect.element(weekday).toHaveTextContent("Sunday");
    await activity.fill("Sleep");
    await choose(category, "Rest");
    await time.fill("23:00");
    await duration.fill("480");
    await save.click();

    const sunday = page.getByRole("button", { name: "Sleep, Rest, Sunday 23:00–24:00" });
    const monday = page.getByRole("button", { name: "Sleep, Rest, Monday 00:00–07:00" });
    await sunday.click();
    await expect.element(weekday).toHaveTextContent("Sunday");
    await expect.element(time).toHaveValue("23:00");
    await editor.getByRole("button", { name: "Cancel" }).click();
    await choose(selectDay, "Monday");
    await monday.click();
    await expect.element(weekday).toHaveTextContent("Sunday");
    await expect.element(duration).toHaveValue(480);
    await activity.fill("Night sleep");
    await save.click();
    await expect.element(planned.getByText("8 hours", { exact: true })).toBeVisible();

    await choose(selectDay, "Monday");
    await addBlock.click();
    await activity.fill("Coffee");
    await time.fill("06:59");
    await duration.fill("15");
    await save.click();
    await expect
      .element(editor.getByRole("alert"))
      .toHaveTextContent(
        "Overlaps Night sleep on Monday, 00:00–07:00. Choose another day, start time, or duration.",
      );
    await expect.element(time).toHaveValue("06:59");
    await time.fill("07:00");
    await save.click();
    await expect
      .element(page.getByRole("button", { name: "Coffee, Routine, Monday 07:00–07:15" }))
      .toBeVisible();
    expect(app.container.scrollWidth).toBeLessThanOrEqual(320);
  } finally {
    await app.close();
  }
});

it("retains a stale editor draft and protects a block that changed in another page", async () => {
  await page.viewport(1280, 900);
  const app = mountPlanner();
  const other = createIdealWeekStore(app.database);
  try {
    await addBlock.click();
    await activity.fill("Commute");
    await choose(category, "Travel");
    await save.click();

    const original = page.getByRole("button", { name: "Commute, Travel, Monday 09:00–10:00" });
    await original.click();
    await activity.fill("Bike ride");
    const saved = await other.load();
    await other.commit(saved.revision, {
      kind: "edit",
      block: { ...saved.blocks[0], activity: "Train" },
    });

    await save.click();
    await expect
      .element(editor.getByRole("alert"))
      .toHaveTextContent(
        "The saved week changed. Load the latest week to continue with your draft.",
      );
    await expect.element(activity).toHaveValue("Bike ride");
    await editor.getByRole("button", { name: "Load latest week" }).click();
    await expect
      .element(editor.getByRole("alert"))
      .toHaveTextContent(
        "The saved block was changed or removed. Keep your draft as a new block or cancel to review the latest week.",
      );
    await editor.getByRole("button", { name: "Keep draft as new block" }).click();
    await choose(weekday, "Tuesday");
    await save.click();
    await expect
      .element(page.getByRole("button", { name: "Train, Travel, Monday 09:00–10:00" }))
      .toBeVisible();
    await expect
      .element(page.getByRole("button", { name: "Bike ride, Travel, Tuesday 09:00–10:00" }))
      .toBeVisible();
  } finally {
    other.close();
    await app.close();
  }
});

it("reports an unreadable week and keeps editing controls hidden until a read succeeds", async () => {
  const database = `weekmargin-test-${crypto.randomUUID()}`;
  const raw = new Dexie(database);
  raw.version(1).stores({ weeks: "id" });
  const weeks = raw.table("weeks");
  await weeks.put({ id: "ideal-week", version: 2, revision: "saved", blocks: [] });
  const app = mountPlanner(database);
  try {
    await expect
      .element(page.getByRole("alert"))
      .toHaveTextContent(
        "Your ideal week could not be loaded. Check that browser storage is available and try again.",
      );
    expect(addBlock.query()).toBeNull();
    await weeks.update("ideal-week", { version: 1 });
    await page.getByRole("button", { name: "Try loading again" }).click();
    await expect.element(addBlock).toBeVisible();
  } finally {
    raw.close();
    await app.close();
  }
});

it("exposes named ui-sdk controls and accepts their changes through the agent API", async () => {
  await page.viewport(320, 740);
  const app = mountPlanner();
  const agent = createAgent();
  try {
    await expect.element(addBlock).toBeVisible();
    const open = await agent.act({ steps: [{ ref: "Add block", action: "press" }] });
    expect(open.ok, open.error?.message).toBe(true);
    await expect.element(activity).toBeVisible();

    const visible = agent
      .snapshot()
      .filter((entry) => !entry.offPage && entry.component !== "more");
    for (const entry of visible) expect(entry.label, entry.ref).toBeTruthy();
    expect(visible.map((entry) => entry.label)).toEqual(
      expect.arrayContaining([
        "Activity",
        "Category",
        "Weekday",
        "Start time",
        "Duration (minutes)",
        "Save",
        "Cancel",
      ]),
    );

    const change = await agent.act({
      steps: [
        { ref: "Activity", action: "setValue", args: ["Practice"] },
        { ref: "Category", action: "setValue", args: ["Goal"] },
      ],
    });
    expect(change.ok, change.error?.message).toBe(true);
    await expect.element(activity).toHaveValue("Practice");
    await expect.element(category).toHaveTextContent("Goal");
    await editor.getByRole("button", { name: "Cancel" }).click();
    await expect.element(addBlock).toHaveFocus();
  } finally {
    await app.close();
  }
});

it("saves an overnight sleep block when randomUUID is unavailable", async () => {
  await page.viewport(420, 740);
  const app = mountPlanner();
  const original = Object.getOwnPropertyDescriptor(crypto, "randomUUID");
  Object.defineProperty(crypto, "randomUUID", { configurable: true, value: undefined });
  try {
    await addBlock.click();
    await activity.fill("Sleep");
    await choose(category, "Rest");
    await time.fill("23:00");
    await duration.fill("480");
    await save.click();

    await expect
      .element(page.getByRole("button", { name: "Sleep, Rest, Monday 23:00–24:00" }))
      .toBeVisible();
    await expect.element(planned.getByText("8 hours", { exact: true })).toBeVisible();
    const saved = await app.store.load();
    expect(saved.revision).toBeTruthy();
    expect(saved.blocks).toMatchObject([
      { activity: "Sleep", category: "Rest", start: 1380, duration: 480 },
    ]);
  } finally {
    if (original) Object.defineProperty(crypto, "randomUUID", original);
    else Reflect.deleteProperty(crypto, "randomUUID");
    await app.close();
  }
});

it("gives the native time control a full row in the editor", async () => {
  await page.viewport(420, 740);
  const app = mountPlanner();
  try {
    await addBlock.click();
    const timeBounds = time.element().getBoundingClientRect();
    const durationBounds = duration.element().getBoundingClientRect();
    expect(timeBounds.bottom).toBeLessThan(durationBounds.top);
    expect(timeBounds.width).toBeGreaterThan(300);
  } finally {
    await app.close();
  }
});

it("fits the editor to its content on desktop and scrolls on short screens", async () => {
  await page.viewport(1440, 900);
  const app = mountPlanner();
  try {
    await addBlock.click();
    const modal = editor.element();
    const bounds = modal.getBoundingClientRect();
    const form = editor
      .getByRole("button", { name: "Save", exact: true })
      .element()
      .closest("form")!;
    expect(bounds.height).toBeLessThan(600);
    expect(bounds.bottom - form.getBoundingClientRect().bottom).toBeLessThan(32);
    expect(Math.abs(bounds.top - (900 - bounds.bottom))).toBeLessThan(2);

    await page.viewport(1440, 350);
    const shortBounds = modal.getBoundingClientRect();
    expect(shortBounds.height).toBeLessThan(350);
    expect(modal.scrollHeight).toBeGreaterThan(modal.clientHeight);
    await editor.getByRole("button", { name: "Cancel", exact: true }).click();
    await expect.element(addBlock).toHaveFocus();
  } finally {
    await app.close();
  }
});
