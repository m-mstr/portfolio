import { defineConfig, devices } from "@playwright/test";

// A different port from `pnpm dev` (3000), so both can run at once.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  // Fail CI if a test was left as test.only by mistake.
  forbidOnly: isCI,
  // No automatic retries: a flaky test should be fixed, not hidden.
  retries: 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL,
    // Keep a step-by-step recording of failed tests for debugging.
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Test the production build, the same code visitors get.
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
