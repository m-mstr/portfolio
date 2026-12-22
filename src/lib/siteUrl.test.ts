import { afterEach, describe, expect, test, vi } from "vitest";

import { siteUrl } from "./siteUrl";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("siteUrl", () => {
  test("uses the production domain Vercel provides", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "example.dev");

    expect(siteUrl()).toBe("https://example.dev");
  });

  test("falls back to the local server", () => {
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");

    expect(siteUrl()).toBe("http://localhost:3000");
  });
});
