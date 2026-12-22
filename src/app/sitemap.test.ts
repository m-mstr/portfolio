import { describe, expect, test, vi } from "vitest";

import sitemap from "./sitemap";

vi.mock("@/lib/siteUrl", () => ({ siteUrl: () => "https://example.dev" }));

describe("sitemap", () => {
  test("lists the home page and the case study", () => {
    expect(sitemap().map((entry) => entry.url)).toEqual([
      "https://example.dev/",
      "https://example.dev/projects/headache-weather",
    ]);
  });
});
