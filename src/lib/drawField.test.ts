import { describe, expect, test } from "vitest";

import { drawChart, drawField } from "./drawField";

// Records the opacity of every dot filled.
function fakeCanvas() {
  const fills: number[] = [];
  const ctx = {
    globalAlpha: 1,
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {},
    arc() {},
    fill() {
      fills.push(ctx.globalAlpha);
    },
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, fills };
}

const POINTS = Array.from({ length: 20 }, (_, i) => ({ x: i * 10, y: 0 }));
const COLORS = { accent: "blue", dot: "grey" };

describe("drawChart", () => {
  test("draws every dot at full strength once the chart is complete", () => {
    const { ctx, fills } = fakeCanvas();

    drawChart(ctx, POINTS, 1, "blue");

    expect(fills).toHaveLength(POINTS.length);
    expect(fills.every((alpha) => alpha === 1)).toBe(true);
  });

  test("fades the whole chart by the given opacity", () => {
    const { ctx, fills } = fakeCanvas();

    drawChart(ctx, POINTS, 1, "blue", 0.4);

    expect(Math.max(...fills)).toBeCloseTo(0.4);
  });
});

describe("drawField", () => {
  test("fades the whole field by the given opacity", () => {
    const { ctx, fills } = fakeCanvas();
    const particles = POINTS.map((p) => ({ ...p, vx: 0, vy: 0 }));

    drawField(ctx, particles, null, COLORS, 0.25);

    expect(fills.every((alpha) => alpha === 0.25)).toBe(true);
  });
});
