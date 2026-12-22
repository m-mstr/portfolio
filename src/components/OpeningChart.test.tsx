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

  test("drops to a low plateau, then to near zero at the end", () => {
    const plateau = ys(0.32, 0.58);
    const end = ys(0.75, 1);

    for (const y of plateau) expect(y).toBeGreaterThan(80);
    for (const y of end) expect(y).toBeGreaterThan(Math.max(...plateau));
    expect(points.at(-1)![1]).toBeGreaterThan(94);
  });

  test("never rises again once the first drop is done", () => {
    const after = ys(0.3, 1);

    after
      .slice(1)
      .forEach((y, i) => expect(y).toBeGreaterThanOrEqual(after[i] - 1));
  });
});
