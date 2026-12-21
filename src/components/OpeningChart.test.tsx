import { describe, expect, test } from "vitest";

import { decayCurve } from "./OpeningChart";

describe("decayCurve", () => {
  test("spreads the points across the full width", () => {
    const points = decayCurve(90);

    expect(points).toHaveLength(90);
    expect(points[0][0]).toBe(0);
    expect(points.at(-1)![0]).toBe(1000);
  });

  test("falls from near the top to near the bottom", () => {
    const points = decayCurve(90);

    expect(points[0][1]).toBeLessThan(10);
    expect(points.at(-1)![1]).toBeGreaterThan(90);
  });
});
