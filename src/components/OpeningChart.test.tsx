import { describe, expect, test } from "vitest";

import { reportingCurve } from "./OpeningChart";

// The box is 1000 x 100 with y pointing down, so a high y is few hours.
const points = reportingCurve(90);
const ys = (from: number, to: number) =>
  points.filter(([x]) => x >= from * 1000 && x <= to * 1000).map(([, y]) => y);

describe("reportingCurve", () => {
  test("spreads the points across the full width", () => {
    expect(points).toHaveLength(90);
    expect(points[0][0]).toBe(0);
    expect(points.at(-1)![0]).toBe(1000);
  });

  test("starts high, with manual reporting at 4 to 6 hours a day", () => {
    for (const y of ys(0, 0.18)) {
      expect(y).toBeGreaterThan(4);
      expect(y).toBeLessThan(40);
    }
  });

  test("falls steadily, with no sudden cliff", () => {
    const falling = ys(0.1, 1);

    falling.slice(1).forEach((y, i) => expect(y - falling[i]).toBeLessThan(4));
  });

  test("is well into its fall by the middle and near zero at the end", () => {
    const [middle] = ys(0.5, 0.52);

    expect(middle).toBeGreaterThan(55);
    expect(middle).toBeLessThan(85);
    expect(points.at(-1)![1]).toBeGreaterThan(94);
  });

  test("never rises again once the fall begins", () => {
    const after = ys(0.12, 1);

    after
      .slice(1)
      .forEach((y, i) => expect(y).toBeGreaterThanOrEqual(after[i] - 1));
  });
});
