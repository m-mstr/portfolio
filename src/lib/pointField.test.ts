import { describe, expect, test } from "vitest";

import { burst, chartPoints, FIELD, links, stepField } from "./pointField";

const RECT = { left: 40, top: 500, width: 1000, height: 100 };
const AREA = { width: 1200, floor: 800 };
const fixed = (n: number) => () => n;
const speed = (p: { vx: number; vy: number }) => Math.hypot(p.vx, p.vy);

describe("chartPoints", () => {
  test("spreads the points across the chart's box, left to right", () => {
    const points = chartPoints(RECT, 90);

    expect(points).toHaveLength(90);
    expect(points[0].x).toBe(40);
    expect(points.at(-1)!.x).toBe(1040);
    for (const p of points) {
      expect(p.y).toBeGreaterThanOrEqual(500);
      expect(p.y).toBeLessThanOrEqual(600);
    }
  });

  test("falls from the top of the box toward the bottom", () => {
    const points = chartPoints(RECT, 90);

    expect(points[0].y).toBeLessThan(points.at(-1)!.y);
  });
});

// Repeatable "random" numbers, so a simulated burst is the same every run.
function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 1664525 + 1013904223) % 2 ** 32;
    return state / 2 ** 32;
  };
}

/** True when the links join every point into one network. */
function isConnected(points: readonly { x: number; y: number }[]) {
  const reached = new Set([0]);
  const edges = links(points, FIELD.linkDistance);
  let grew = true;
  while (grew) {
    grew = false;
    for (const { a, b } of edges) {
      if (reached.has(a) !== reached.has(b)) {
        reached.add(a);
        reached.add(b);
        grew = true;
      }
    }
  }
  return reached.size === points.length;
}

describe("burst", () => {
  test("sends every point upward, within the spread and speed", () => {
    for (const p of burst(chartPoints(RECT, 90), seeded(1))) {
      expect(p.vy).toBeLessThan(0);
      expect(Math.abs(Math.atan2(p.vx, -p.vy))).toBeLessThanOrEqual(
        FIELD.burstSpread,
      );
      expect(speed(p)).toBeGreaterThanOrEqual(FIELD.burstMin);
      expect(speed(p)).toBeLessThan(FIELD.burstMin + FIELD.burstRange);
    }
  });

  test("keeps the field one connected network for seconds after the break", () => {
    const random = seeded(7);
    const start = chartPoints(
      { left: 58, top: 700, width: 1324, height: 100 },
      90,
    );
    let field = burst(start, random);
    const area = { width: 1440, floor: Math.max(...start.map((p) => p.y)) };

    // 300 frames: about 5 seconds.
    for (let frame = 0; frame < 300; frame++) {
      field = stepField(field, area, null, random);
    }

    expect(isConnected(field)).toBe(true);
  });
});

describe("stepField", () => {
  const moving = { x: 600, y: 400, vx: 2, vy: 0 };

  test("moves each point by its speed and slows it down", () => {
    const [p] = stepField([moving], AREA, null, fixed(0.5));

    expect(p.vx).toBeCloseTo(2 * FIELD.damping);
    expect(p.x).toBeCloseTo(600 + 2 * FIELD.damping);
  });

  test("pulls points near the pointer toward it, and leaves far ones alone", () => {
    const still = { x: 600, y: 400, vx: 0, vy: 1 };
    const [near] = stepField([still], AREA, { x: 700, y: 400 }, fixed(0.5));
    const [far] = stepField([still], AREA, { x: 1100, y: 400 }, fixed(0.5));

    expect(near.vx).toBeGreaterThan(0);
    expect(far.vx).toBe(0);
  });

  test("wraps a point that leaves one edge round to the other", () => {
    const [p] = stepField(
      [{ x: AREA.width + FIELD.wrapMargin, y: 400, vx: 5, vy: 0 }],
      AREA,
      null,
      fixed(0.5),
    );

    expect(p.x).toBe(-FIELD.wrapMargin);
  });

  test("keeps every point above the floor: past it, a point comes back at the top", () => {
    const [p] = stepField(
      [{ x: 600, y: AREA.floor - 1, vx: 0, vy: 5 }],
      AREA,
      null,
      fixed(0.5),
    );

    expect(p.y).toBe(-FIELD.wrapMargin);
  });

  test("brings a point that leaves the top back in along the floor", () => {
    const [p] = stepField(
      [{ x: 600, y: -FIELD.wrapMargin, vx: 0, vy: -5 }],
      AREA,
      null,
      fixed(0.5),
    );

    expect(p.y).toBe(AREA.floor);
  });

  test("nudges a point that has almost stopped so the field keeps drifting", () => {
    const [p] = stepField(
      [{ x: 600, y: 400, vx: 0, vy: 0 }],
      AREA,
      null,
      fixed(1),
    );

    expect(speed(p)).toBeGreaterThan(0);
  });

  test("returns new points and leaves the input untouched", () => {
    const input = [{ ...moving }];
    const out = stepField(input, AREA, null, fixed(0.5));

    expect(out[0]).not.toBe(input[0]);
    expect(input[0]).toEqual(moving);
  });
});

describe("links", () => {
  test("joins only points closer than the limit, stronger when closer", () => {
    const out = links(
      [
        { x: 0, y: 0 },
        { x: 50, y: 0 },
        { x: 500, y: 0 },
      ],
      100,
    );

    expect(out).toEqual([{ a: 0, b: 1, strength: 0.5 }]);
  });
});
