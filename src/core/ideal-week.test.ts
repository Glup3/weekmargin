import { describe, expect, it } from "vite-plus/test";
import { applyChange, emptyWeek, findOverlap, splitBlock, validateSavedWeek } from "./ideal-week";
import type { Block } from "./ideal-week";

const work: Block = {
  id: "work",
  category: "Work",
  activity: "Work",
  weekday: 0,
  start: 540,
  duration: 480,
};
const french: Block = {
  id: "french",
  category: "Goal",
  activity: "French",
  weekday: 0,
  start: 1020,
  duration: 20,
};
const sleep: Block = {
  id: "sleep",
  category: "Rest",
  activity: "Sleep",
  weekday: 6,
  start: 1380,
  duration: 480,
};

describe("ideal week rules", () => {
  it("allows adjacency and reports overlaps with activities and buffers", () => {
    const buffer: Block = { ...french, id: "buffer", category: "Buffer", activity: "Buffer" };
    expect(findOverlap(french, [work])).toBeUndefined();
    expect(findOverlap({ ...french, start: 1019 }, [work])?.block).toBe(work);
    expect(findOverlap({ ...french, start: 1039 }, [buffer])?.block).toBe(buffer);
    expect(findOverlap({ ...french, start: 1040 }, [buffer])).toBeUndefined();
  });

  it("splits at midnight and wraps Sunday into Monday with the same block identity", () => {
    expect(splitBlock({ ...sleep, weekday: 2 })).toEqual([
      { block: { ...sleep, weekday: 2 }, weekday: 2, start: 1380, end: 1440 },
      { block: { ...sleep, weekday: 2 }, weekday: 3, start: 0, end: 420 },
    ]);
    expect(splitBlock(sleep)).toEqual([
      { block: sleep, weekday: 6, start: 1380, end: 1440 },
      { block: sleep, weekday: 0, start: 0, end: 420 },
    ]);
    expect(findOverlap({ ...french, start: 419 }, [sleep])?.weekday).toBe(0);
    expect(findOverlap({ ...french, weekday: 6, start: 1379 }, [sleep])?.weekday).toBe(6);
    expect(findOverlap({ ...french, start: 420 }, [sleep])).toBeUndefined();
  });

  it("adds a duplicate under a new ID and edits or deletes it independently", () => {
    const duplicate = { ...french, id: "copy", weekday: 1 };
    const placed = applyChange([french], { kind: "add", block: duplicate });
    const moved = { ...duplicate, start: 1000 };
    const edited = applyChange(placed, { kind: "edit", block: moved });
    expect(edited).toEqual([french, moved]);
    expect(applyChange(edited, { kind: "delete", id: moved.id })).toEqual([french]);
    expect(() => applyChange(edited, { kind: "add", block: moved })).toThrow();
  });

  it("rejects malformed or inconsistent stored records", () => {
    const saved = { ...emptyWeek(), revision: "saved", blocks: [french, work] };
    expect(validateSavedWeek(saved)).toEqual(saved);
    expect(() => validateSavedWeek({ ...saved, version: 2 })).toThrow();
    expect(() => validateSavedWeek({ ...saved, blocks: [{ ...work, duration: 1.5 }] })).toThrow();
    expect(() =>
      validateSavedWeek({ ...saved, blocks: [{ ...work, start: 1019 }, french] }),
    ).toThrow();
    const sparse = [work];
    sparse.length = 2;
    expect(() => validateSavedWeek({ ...saved, blocks: sparse })).toThrow();
    expect(() =>
      validateSavedWeek({ ...saved, blocks: [work, { ...work, weekday: 1 }] }),
    ).toThrow();
  });
});
