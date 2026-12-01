# Weekmargin

Weekmargin is a personal planner for one reusable Monday–Sunday week. The calendar shows the whole week on a wide screen. On a smaller screen, choose a weekday in the agenda.

Choose **Add block** to enter an activity, category, weekday, start time, and duration. Use **Buffer** to reserve time. Open a saved block to edit it, duplicate it to a new slot, or confirm deletion. **Save** commits the change and **Cancel** discards your draft. If two blocks overlap, the editor shows the conflicting block and its time so you can adjust your draft. An overnight block appears on each day it spans and opens the same editor from every portion.

Expand a category in **Planned time** to see how much time you assigned to each activity. The summary shows planned activity, buffer, and unallocated time across the 168-hour week.

The app saves one week in IndexedDB under the app’s origin in this browser profile. Anyone using the same profile can open it. Clearing browser data can remove it. The app has no sign-in, device sync, or application-level encryption. If another tab saves first, the editor keeps your draft and asks you to load the latest week before continuing.

See the [project intent](docs/intent.md) and [v1 specification](docs/spec.md).

## Development

Use Node.js 26.14.0 from `.node-version` and pnpm 12.25.1 from `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm run dev
```

Playwright's `--with-deps` flag installs Linux system dependencies. On macOS or Windows, use `pnpm exec playwright install chromium`.

```sh
pnpm run fmt     # Format the project
pnpm run check   # Check formatting, lint, and types
pnpm test        # Run Node and headless Chromium tests
pnpm run build   # Build the static app
```

The project's Vite+ package supplies the CLI, Vite, Vitest, Oxlint, and Oxfmt. When upgrading it, align the Vite alias and Vitest pin in `pnpm-workspace.yaml` and the Playwright provider version in `package.json` with its bundled versions. The block editor uses ui-sdk and the browser store uses Dexie.

## Static hosting

Publish the contents of `dist/` to a dedicated HTTPS origin. Serve the app from the origin root with its bundled assets and system fonts.

Set a restrictive Content Security Policy as an HTTP response header. Start with `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` and verify the actual policy against the build once a host is selected. Keep inline scripts, dynamic code evaluation, cross-origin connections, object embedding, and framing blocked. See the [hosting requirements](docs/spec.md#6-security-privacy-and-policy-concerns).

To smoke-test the build locally, run `pnpm run preview` after building. Open the editor from the calendar and agenda, complete a keyboard edit, and refresh. Check the layout at desktop width and at 320 CSS pixels. Verify that only static assets are requested and that activity names stay out of request URLs and payloads.
