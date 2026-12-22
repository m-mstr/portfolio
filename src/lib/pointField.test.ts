import { describe, expect, test } from "vitest";

import {
  burst,
  chartPoints,
  FIELD,
  links,
  settleField,
  STAR_BASELINE,
  starCount,
  starScale,
  STARS,
  stepField,
} from "./pointField";

const RECT = { left: 40, top: 500, width: 1000, height: 100 };
const AREA = { width: 1200, ceiling: 0, floor: 800 };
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
  let grew = true;
  while (grew) {
    grew = false;
    for (const { a, b } of links(points, FIELD.linkDistance)) {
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
  test("pushes points out in every direction, not just up", () => {
    const field = burst(chartPoints(RECT, 90), seeded(1), 400);

    expect(field.some((p) => p.vy > 0)).toBe(true);
    expect(field.some((p) => p.vy < 0)).toBe(true);
    expect(field.some((p) => p.vx > 0)).toBe(true);
    expect(field.some((p) => p.vx < 0)).toBe(true);
  });

  for (const boxHeight of [120, 300, 622]) {
    test(`on a ${boxHeight}px tall box, each point travels the same share of its height`, () => {
      // Far from the sides, so no point wraps round.
      const start = chartPoints({ ...RECT, left: 5000 }, 90);
      let field = burst(start, seeded(3), boxHeight);
      const area = { width: 10_000, ceiling: -10_000, floor: 10_000 };

      for (let frame = 0; frame < 600; frame++) {
        field = stepField(field, area, null, () => 0.5);
      }

      field.forEach((p, i) => {
        const travelled = Math.hypot(p.x - start[i].x, p.y - start[i].y);
        expect(travelled).toBeGreaterThanOrEqual(
          boxHeight * FIELD.reachMin * 0.99,
        );
        expect(travelled).toBeLessThanOrEqual(
          boxHeight * (FIELD.reachMin + FIELD.reachRange),
        );
      });
    });
  }

  test("keeps every point inside the box after the break", () => {
    const start = chartPoints(
      { left: 58, top: 520, width: 1324, height: 260 },
      90,
    );
    const area = { width: 1440, ceiling: 500, floor: 800 };
    let field = burst(start, seeded(5), area.floor - area.ceiling);

    for (let frame = 0; frame < 600; frame++) {
      field = stepField(field, area, null, seeded(frame));
      for (const p of field) {
        expect(p.y).toBeGreaterThanOrEqual(area.ceiling);
        expect(p.y).toBeLessThanOrEqual(area.floor);
      }
    }
  });

  test("keeps the field one connected network for seconds after the break", () => {
    const random = seeded(7);
    const area = { width: 1440, ceiling: 500, floor: 900 };
    const start = chartPoints(
      { left: 58, top: 700, width: 1324, height: 100 },
      90,
    );
    let field = burst(start, random, area.floor - area.ceiling);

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

  test("bounces a point off the floor, back into the box", () => {
    const [p] = stepField(
      [{ x: 600, y: AREA.floor - 1, vx: 0, vy: 5 }],
      AREA,
      null,
      fixed(0.5),
    );

    expect(p.y).toBeLessThanOrEqual(AREA.floor);
    expect(p.vy).toBeLessThan(0);
  });

  test("bounces a point off the ceiling, back into the box", () => {
    const area = { ...AREA, ceiling: 500 };
    const [p] = stepField(
      [{ x: 600, y: 501, vx: 0, vy: -5 }],
      area,
      null,
      fixed(0.5),
    );

    expect(p.y).toBeGreaterThanOrEqual(500);
    expect(p.vy).toBeGreaterThan(0);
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

describe("settleField", () => {
  test("runs a burst forward until the stars drift slowly, all inside the area", () => {
    const start = burst(
      Array.from({ length: 40 }, (_, i) => ({ x: 30 * i, y: 700 })),
      () => 0.5,
      AREA.floor - AREA.ceiling,
    );

    const settled = settleField(start, AREA, () => 0.5);

    for (const p of settled) {
      expect(Math.hypot(p.vx, p.vy)).toBeLessThan(FIELD.restSpeed * 2);
      expect(p.y).toBeGreaterThanOrEqual(AREA.ceiling - FIELD.wrapMargin);
      expect(p.y).toBeLessThanOrEqual(AREA.floor);
    }
  });
});

describe("starScale", () => {
  test("is 1 at the baseline box, a 3440x1300 screen's", () => {
    expect(starScale(STAR_BASELINE)).toBe(1);
  });

  test("shrinks with the box, by the square root of its area, drawn 200% bigger than that", () => {
    // A sixteenth of the area: a quarter of the size, under the full-size cap even after the boost.
    const sixteenth = {
      width: STAR_BASELINE.width / 4,
      height: STAR_BASELINE.height / 4,
    };

    expect(starScale(sixteenth)).toBeCloseTo(0.25 * 3);
  });

  test("never draws a smaller box's stars bigger than the baseline's", () => {
    const nearly = {
      width: STAR_BASELINE.width * 0.9,
      height: STAR_BASELINE.height,
    };

    expect(starScale(nearly)).toBe(1);
  });

  test("grows past 1 for a box bigger than the baseline", () => {
    const big = {
      width: STAR_BASELINE.width * 2,
      height: STAR_BASELINE.height * 2,
    };

    expect(starScale(big)).toBeCloseTo(2);
  });

  test("gives the baseline width the full count", () => {
    expect(starCount(STAR_BASELINE.width)).toBe(STARS.max);
  });

  test("keeps the count in proportion to width from 1920px up", () => {
    expect(starCount(1920)).toBe(Math.round((STARS.max * 1920) / 3440));
  });

  test("boosts a narrower width gradually, more the narrower it is", () => {
    const boost = (width: number) =>
      starCount(width) / ((STARS.max * width) / STAR_BASELINE.width);

    expect(starCount(390)).toBe(
      Math.round(((STARS.max * 390) / 3440) * (1920 / 390) ** 0.58),
    );
    expect(boost(390)).toBeGreaterThan(boost(1024));
    expect(boost(1024)).toBeGreaterThan(1);
    expect(boost(2000)).toBeCloseTo(1, 2);
  });

  test("never drops below the minimum or goes above the maximum", () => {
    expect(starCount(10)).toBe(STARS.min);
    expect(starCount(STAR_BASELINE.width * 2)).toBe(STARS.max);
  });

  test("pulls toward the pointer only within the scaled radius", () => {
    const still = { x: 600, y: 400, vx: 0, vy: 1 };
    const pointer = { x: 600 + FIELD.pullRadius * 0.75, y: 400 };

    const [full] = stepField([still], AREA, pointer, () => 0.5);
    const [half] = stepField(
      [still],
      { ...AREA, scale: 0.5 },
      pointer,
      () => 0.5,
    );

    expect(full.vx).toBeGreaterThan(0);
    expect(half.vx).toBe(0);
  });
});
