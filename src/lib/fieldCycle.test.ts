import { describe, expect, test } from "vitest";

import {
  advanceCycle,
  CYCLE,
  gatherPoints,
  glideHome,
  offsetsBetween,
  startCycle,
} from "./fieldCycle";

function run(state: ReturnType<typeof startCycle>, ms: number) {
  const entered: string[] = [];
  let current = state;
  for (let t = 0; t < ms; t += 50) {
    const next = advanceCycle(current, 50);
    if (next.entered) entered.push(next.entered);
    current = next.state;
  }
  return { state: current, entered };
}

describe("field cycle", () => {
  test("a return visit holds the chart for 3s, then bursts", () => {
    const start = startCycle(true);
    expect(start.phase).toBe("hold");

    expect(run(start, CYCLE.arrivalHoldMs - 50).state.phase).toBe("hold");
    expect(run(start, CYCLE.arrivalHoldMs).entered).toEqual(["field"]);
  });

  test("after the intro it starts as the field", () => {
    expect(startCycle(false).phase).toBe("field");
  });

  test("loops: field 10s, gather, chart 5s, then the field again", () => {
    const { entered } = run(
      startCycle(false),
      CYCLE.fieldMs + CYCLE.gatherMs + CYCLE.holdMs,
    );

    expect(entered).toEqual(["gather", "hold", "field"]);
  });

  test("holds the chart 5s inside the loop, not the 3s of a return visit", () => {
    const { state } = run(startCycle(false), CYCLE.fieldMs + CYCLE.gatherMs);
    expect(state.phase).toBe("hold");

    expect(run(state, CYCLE.holdMs - 100).state.phase).toBe("hold");
  });
});

describe("gatherPoints", () => {
  const from = [{ x: 0, y: 0 }];
  const to = [{ x: 100, y: 50 }];

  test("starts where the stars are and ends on the chart", () => {
    expect(gatherPoints(from, to, 0)[0]).toMatchObject({ x: 0, y: 0 });
    expect(gatherPoints(from, to, 1)[0]).toMatchObject({ x: 100, y: 50 });
  });

  test("eases: slow at both ends, halfway at the middle", () => {
    expect(gatherPoints(from, to, 0.5)[0].x).toBeCloseTo(50);
    expect(gatherPoints(from, to, 0.1)[0].x).toBeLessThan(10);
    expect(gatherPoints(from, to, 0.9)[0].x).toBeGreaterThan(90);
  });

  test("the gathered points are still, so the burst starts clean", () => {
    expect(gatherPoints(from, to, 1)[0]).toMatchObject({ vx: 0, vy: 0 });
  });
});

describe("glideHome", () => {
  const home = [
    { x: 100, y: 500, vx: 1, vy: -1 },
    { x: 200, y: 520, vx: 0, vy: 2 },
  ];
  const lifted = [
    { x: 100, y: 300 },
    { x: 210, y: 360 },
  ];
  const offsets = offsetsBetween(lifted, home);

  test("starts each star where the intro's stretched chart showed it", () => {
    const drawn = glideHome(home, offsets, 0);

    expect(drawn.map(({ x, y }) => ({ x, y }))).toEqual(lifted);
  });

  test("ends each star at its own place in the box", () => {
    expect(glideHome(home, offsets, 1)).toEqual(home);
    expect(glideHome(home, offsets, 2)).toEqual(home);
  });

  test("eases: slow at both ends, halfway at the midpoint", () => {
    const at = (t: number) => glideHome(home, offsets, t)[0].y;

    expect(at(0.5)).toBeCloseTo(400);
    expect(at(0.1) - at(0)).toBeLessThan(at(0.55) - at(0.45));
  });

  test("returns new stars and leaves the input untouched", () => {
    const before = structuredClone(home);

    glideHome(home, offsets, 0.3);

    expect(home).toEqual(before);
  });
});
