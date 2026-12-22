import { describe, expect, test, vi } from "vitest";

import robots from "./robots";

vi.mock("@/lib/siteUrl", () => ({ siteUrl: () => "https://example.dev" }));

describe("robots", () => {
  test("allows every crawler and points to the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://example.dev/sitemap.xml",
    });
  });
});
