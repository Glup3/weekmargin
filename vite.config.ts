import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  optimizeDeps: {
    include: [
      "@ui-sdk/react/agent",
      "@ui-sdk/react/button",
      "@ui-sdk/react/collapsible",
      "@ui-sdk/react/dialog",
      "@ui-sdk/react/field",
      "@ui-sdk/react/input",
      "@ui-sdk/react/select",
    ],
  },
  fmt: {
    ignorePatterns: ["docs/**", "pnpm-lock.yaml"],
  },
  lint: {
    jsPlugins: ["@shadcn/lint"],
    options: {
      typeAware: true,
      typeCheck: true,
    },
  },
  test: {
    projects: [
      {
        test: {
          name: "unit",
          environment: "node",
          include: ["src/**/*.test.ts"],
        },
      },
      {
        extends: true,
        test: {
          name: "chromium",
          include: ["tests/**/*.browser.test.{ts,tsx}"],
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
  },
});
