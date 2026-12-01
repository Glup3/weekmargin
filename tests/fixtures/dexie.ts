import { createIdealWeekStore, StaleWeekError } from "../../src/storage/ideal-week-store";

const databaseName = new URLSearchParams(location.search).get("database");
const save = document.querySelector("button");
const result = document.querySelector("output");

if (!databaseName?.startsWith("weekmargin-test-") || !save || !result) {
  throw new Error("Missing test database name or fixture elements");
}

const store = createIdealWeekStore(databaseName);
const saved = await store.load();
result.value = saved.blocks[0]?.activity ?? "Empty";
save.disabled = false;
save.addEventListener("click", () => {
  save.disabled = true;
  void store
    .commit(saved.revision, {
      kind: "add",
      block: {
        id: crypto.randomUUID(),
        activity: "French",
        category: "Goal",
        weekday: 0,
        start: 540,
        duration: 20,
      },
    })
    .then(() => {
      result.value = "Committed";
    })
    .catch((error: unknown) => {
      result.value = error instanceof StaleWeekError ? "Stale" : "Failed";
    })
    .finally(() => store.close());
});
addEventListener("pagehide", () => store.close());
