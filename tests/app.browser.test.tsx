import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { expect, it } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser/context";
import { App } from "../src/App";
import "../src/styles.css";

it("opens the named About dialog by keyboard and restores focus on Escape", async () => {
  const container = document.createElement("div");
  document.body.append(container);
  const root = createRoot(container);
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  try {
    await expect.element(page.getByRole("heading", { name: "Weekmargin" })).toBeVisible();

    const trigger = page.getByRole("button", { name: "About", exact: true });
    const dialog = page.getByRole("dialog", { name: "About Weekmargin" });

    await userEvent.tab();
    await expect.element(trigger).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(dialog).toBeVisible();
    await expect.element(dialog.getByRole("button", { name: "Close" })).toHaveFocus();

    await userEvent.keyboard("{Escape}");
    await expect.poll(() => dialog.query()).toBeNull();
    await expect.element(trigger).toHaveFocus();
  } finally {
    root.unmount();
    container.remove();
  }
});
