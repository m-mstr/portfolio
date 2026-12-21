import { describe, expect, test } from "vitest";

import { formatMonth, formatRange } from "./dates";

describe("formatMonth", () => {
  test("turns a YYYY-MM date into a short month and year", () => {
    expect(formatMonth("2025-12")).toBe("Dec 2025");
    expect(formatMonth("2026-01")).toBe("Jan 2026");
  });

  test.each(["2025-13", "2025-00", "2025-1", "Dec 2025", ""])(
    'rejects "%s" so a typo fails the build instead of showing on the site',
    (bad) => {
      expect(() => formatMonth(bad)).toThrow(/YYYY-MM/);
    },
  );
});

describe("formatRange", () => {
  test("shows a finished role as start – end", () => {
    expect(formatRange("2025-06", "2025-12")).toBe("Jun 2025 – Dec 2025");
  });

  test("shows a current role (no end date) as start – present", () => {
    expect(formatRange("2026-05", null)).toBe("May 2026 – present");
  });
});
