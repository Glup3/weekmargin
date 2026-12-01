# Weekmargin

Weekmargin is a personal planner for building a realistic week around your routines, goals, and hobbies. The current build is a single-screen placeholder. The planner is designed to run in the browser and keep each plan in its browser profile. See the [project intent](docs/intent.md) and [v1 specification](docs/spec.md).

## Development

Use Node.js 26.14.0 from `.node-version` and pnpm 12.25.1 from `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install --with-deps chromium
pnpm run dev
```

Playwright's `--with-deps` flag installs Linux system dependencies. On macOS or Windows, use `pnpm exec playwright install chromium`.

```sh
pnpm run fmt     # Format the scaffold
pnpm run check   # Check formatting, lint, and types
pnpm test        # Run Node and headless Chromium tests
pnpm run build   # Build the static app
```

The project's Vite+ package supplies the CLI, Vite, Vitest, Oxlint, and Oxfmt. When upgrading it, align the Vite alias and Vitest pin in `pnpm-workspace.yaml` and the Playwright provider version in `package.json` with its bundled versions. The About dialog uses the current UI SDK beta. Dexie is exercised by a test-only IndexedDB fixture.

## Static hosting

Publish the contents of `dist/` to a dedicated HTTPS origin. The build serves a single screen from the origin root. Use system fonts and serve bundled assets from that origin.

Set a restrictive Content Security Policy as an HTTP response header. Start with `default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'` and verify the actual policy against the build once a host is selected. Keep inline scripts, dynamic code evaluation, cross-origin connections, object embedding, and framing blocked. See the [hosting requirements](docs/spec.md#6-security-privacy-and-policy-concerns).

To smoke-test the build locally, run `pnpm run preview` after building and open the URL it prints. Check at 320 CSS pixels and at desktop width. Tab to **About**, open it with Enter, and press Escape to close it and restore focus. Verify that the page fits both widths, requests stay on the preview origin, and the Dexie fixture is absent from `dist/`.
