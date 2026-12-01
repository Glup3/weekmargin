# Plan: Weekmargin project scaffold (from intent.md 2026-12-01)

Build a deployable Weekmargin placeholder and establish the repo toolchain. Planner features and hosting are follow-up work. [Intent](../intent.md) · [v1 spec](../spec.md)

## Files that change

- Repo setup (new) — `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.node-version`, `.gitignore`, `tsconfig.json`, `vite.config.ts`.
- App and core (new) — `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles.css`, `src/core/week.ts`.
- Tests (new) — `src/core/week.test.ts`, `tests/app.browser.test.tsx`, `tests/dexie.browser.test.ts`, `tests/fixtures/dexie.html`.
- CI (new) — `.github/workflows/ci.yml`. Developer and static hosting instructions (update) — `README.md`.

## Order of work

1. Set up one private package with Node `26.14.0` and pin the latest stable pnpm release in `package.json`. Resolve the latest stable package releases at implementation time and commit the lockfile. Use React and strict TypeScript, with project-local Vite+ providing Vite, Vitest, Oxlint, and Oxfmt. Configure type-aware lint and type checking, and add pnpm scripts for dev, formatting, checks, tests, build, and preview. [Vite+ local CLI](https://viteplus.dev/guide/local-cli)
2. Build the responsive placeholder with the Weekmargin name, a short message, and an About dialog using `@ui-sdk/react` and `@ui-sdk/core`. Use semantic HTML, Tailwind CSS via `@tailwindcss/vite`, semantic theme tokens, and system fonts. Add a pure helper that takes an ISO calendar date already resolved in the planning time zone and returns that week's Monday. [ui-sdk React installation](https://ui-sdk.dev/docs/react/installation) · [Tailwind CSS Vite setup](https://tailwindcss.com/docs/installation/using-vite)
3. Set up Vitest projects for Node and headless Chromium using the Playwright provider. Add unit tests for the week helper and browser tests for keyboard interaction and persistence. Use `dexie` as the IndexedDB layer, exercised in a test-only fixture until planner persistence is implemented. [Vite+ Vitest integration](https://viteplus.dev/guide/migrate#vitest) · [Dexie documentation](https://dexie.org/docs/)
4. Add a read-only GitHub Actions verification job on pull requests and pushes to `main`. Pin Actions to commit SHAs. Use the repo's Node and pnpm pins, run `pnpm install --frozen-lockfile`, install Chromium and its Linux dependencies with `pnpm exec playwright install --with-deps chromium`, and run the same pnpm scripts used locally.
5. Document setup, `dist/` as the deployable artifact, and local smoke testing with `pnpm run preview`. Record the requirement for a dedicated HTTPS origin and a restrictive Content Security Policy. Verify the policy against the build once a host is selected. [Hosting requirements](../spec.md#6-security-privacy-and-policy-concerns)

## Risks

- Vite+ sets the Vite and Vitest versions for the integrated toolchain. Match their resolutions in `pnpm-workspace.yaml` to the bundled versions, and use the matching Playwright provider and a compatible Playwright release. Check package peer compatibility when resolving the latest releases.
- Reloading the Vitest runner would interrupt the storage test. Use Dexie to write to a unique test database, wait for the transaction to commit, reload a separate same-origin fixture page, and clean up the database afterward. Keep the fixture out of the production entry points.
- The selected host must support the spec's CSP. Serve bundled assets from the app origin and block inline scripts, dynamic code evaluation, cross-origin connections, object embedding, and framing. [Security and privacy requirements](../spec.md#6-security-privacy-and-policy-concerns)

## Proof

- A clean checkout passes `pnpm install --frozen-lockfile`, Chromium installation, `pnpm run check`, `pnpm test`, and `pnpm run build`. GitHub Actions runs the same verification on pull requests and pushes to `main` once the repository is connected.
- Unit tests cover Monday, Sunday, and a week that starts in the previous calendar year. Chromium tests verify keyboard opening, the dialog's accessible name, Escape dismissal, and focus restoration. The Dexie test reads a synthetic record after reload.
- Preview the production build at 320 CSS pixels and desktop width. Confirm the dialog works by keyboard, the fixture is absent from `dist/`, and runtime requests stay on the app origin.
