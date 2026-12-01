import Dexie from "dexie";
import { expect, it, vi } from "vite-plus/test";
import type { Block } from "../src/core/ideal-week";
import { createIdealWeekStore } from "../src/storage/ideal-week-store";

const french: Block = {
  id: "french",
  activity: "French",
  category: "Goal",
  weekday: 0,
  start: 540,
  duration: 20,
};

function openFixture(database: string) {
  const frame = document.createElement("iframe");
  frame.title = "Dexie reload fixture";
  frame.src = `/tests/fixtures/dexie.html?database=${database}`;
  document.body.append(frame);
  return {
    result: () => frame.contentDocument?.querySelector("output")?.value,
    save: () => frame.contentDocument?.querySelector("button")?.click(),
    reload: () => frame.contentWindow?.location.reload(),
    close: () => frame.remove(),
  };
}

it("restores a saved week after reload and rejects a stale write from a second page", async () => {
  const database = `weekmargin-test-${crypto.randomUUID()}`;
  const first = openFixture(database);
  const second = openFixture(database);

  try {
    await expect.poll(first.result).toBe("Empty");
    await expect.poll(second.result).toBe("Empty");
    first.save();
    await expect.poll(first.result).toBe("Committed");
    second.save();
    await expect.poll(second.result).toBe("Stale");
    first.reload();
    await expect.poll(first.result).toBe("French");
  } finally {
    first.close();
    second.close();
    await Dexie.delete(database);
  }
});

it("rolls back an aborted write and restores the previous revision", async () => {
  const database = `weekmargin-test-${crypto.randomUUID()}`;
  const store = createIdealWeekStore(database);
  try {
    const saved = await store.commit(null, { kind: "add", block: french });
    const put = Reflect.get(IDBObjectStore.prototype, "put") as IDBObjectStore["put"];
    const abort = vi.spyOn(IDBObjectStore.prototype, "put").mockImplementation(function (
      this: IDBObjectStore,
      ...args: Parameters<IDBObjectStore["put"]>
    ) {
      const request = put.apply(this, args);
      request.addEventListener("success", () => this.transaction.abort());
      return request;
    });
    try {
      await expect(
        store.commit(saved.revision, { kind: "edit", block: { ...french, duration: 60 } }),
      ).rejects.toThrow();
    } finally {
      abort.mockRestore();
    }
    await expect(store.load()).resolves.toEqual(saved);
  } finally {
    store.close();
    await Dexie.delete(database);
  }
});

it("does not replace an unsupported record on read or write", async () => {
  const database = `weekmargin-test-${crypto.randomUUID()}`;
  const db = new Dexie(database);
  db.version(1).stores({ weeks: "id" });
  const weeks = db.table("weeks");
  const unsupported = { id: "ideal-week", version: 2, revision: "other", blocks: [] };
  const store = createIdealWeekStore(database);
  try {
    await weeks.put(unsupported);
    await expect(store.load()).rejects.toThrow("Invalid or unsupported ideal week.");
    await expect(store.commit(null, { kind: "add", block: french })).rejects.toThrow(
      "Invalid or unsupported ideal week.",
    );
    await expect(weeks.get("ideal-week")).resolves.toEqual(unsupported);
  } finally {
    store.close();
    db.close();
    await Dexie.delete(database);
  }
});
