import Dexie from "dexie";
import { expect, it } from "vite-plus/test";

it("reads a committed Dexie record after reloading a same-origin fixture", async () => {
  const database = `weekmargin-test-${crypto.randomUUID()}`;
  const fixture = document.createElement("iframe");
  fixture.title = "Dexie reload fixture";
  fixture.src = `/tests/fixtures/dexie.html?database=${database}`;
  document.body.append(fixture);

  const readResult = () => fixture.contentDocument?.querySelector("output")?.value;

  try {
    await expect.poll(readResult).toBe("Empty");
    fixture.contentDocument?.querySelector("button")?.click();
    await expect.poll(readResult).toBe("Committed");

    fixture.contentWindow?.location.reload();
    await expect.poll(readResult).toBe("Synthetic week");
  } finally {
    fixture.remove();
    await Dexie.delete(database);
  }
});
