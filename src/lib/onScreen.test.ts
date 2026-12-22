import { describe, expect, test } from "vitest";

import { isOnScreenNow } from "./onScreen";

const report = (isIntersecting: boolean) =>
  ({ isIntersecting }) as IntersectionObserverEntry;

describe("isOnScreenNow", () => {
  test("goes by the latest report when several arrive at once", () => {
    expect(isOnScreenNow([report(false), report(true)])).toBe(true);
    expect(isOnScreenNow([report(true), report(false)])).toBe(false);
  });

  test("is false with no reports", () => {
    expect(isOnScreenNow([])).toBe(false);
  });
});
