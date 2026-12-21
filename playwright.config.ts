import { defineConfig, devices } from "@playwright/test";

// Not 3000, so pnpm dev can run alongside.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  // No retries: fix flaky tests instead.
  retries: 0,
  reporter: isCI ? "github" : "list",
  use: {
    baseURL,
    // Start from the finished hero; tests that need motion turn it on and skip the intro.
    reducedMotion: "reduce",
    trace: "retain-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    command: `pnpm build && pnpm start --port ${PORT}`,
    url: baseURL,
    reuseExistingServer: !isCI,
    timeout: 180_000,
  },
});
