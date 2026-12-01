import Dexie from "dexie";
import { applyChange, emptyWeek, validateSavedWeek } from "../core/ideal-week";
import type { IdealWeek, WeekChange } from "../core/ideal-week";

import { createLocalId } from "../core/local-id";

const DATABASE_NAME = "weekmargin";

export class StaleWeekError extends Error {}

export function createIdealWeekStore(databaseName = DATABASE_NAME) {
  const db = new Dexie(databaseName);
  db.version(1).stores({ weeks: "id" });
  const weeks = db.table<IdealWeek, IdealWeek["id"]>("weeks");

  async function load(): Promise<IdealWeek> {
    const saved: unknown = await weeks.get("ideal-week");
    return saved === undefined ? emptyWeek() : validateSavedWeek(saved);
  }

  return {
    load,
    commit(expectedRevision: IdealWeek["revision"], change: WeekChange): Promise<IdealWeek> {
      return db.transaction("rw", weeks, async () => {
        const saved = await load();
        if (saved.revision !== expectedRevision) {
          throw new StaleWeekError("A different revision is saved in this browser.");
        }

        const next: IdealWeek = {
          ...saved,
          revision: createLocalId(),
          blocks: applyChange(saved.blocks, change),
        };
        await weeks.put(next);
        return next;
      });
    },
    close() {
      db.close();
    },
  };
}

export type IdealWeekStore = ReturnType<typeof createIdealWeekStore>;
