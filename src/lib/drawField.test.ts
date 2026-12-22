import { describe, expect, test } from "vitest";

import { drawChart, drawField } from "./drawField";

// Records the opacity of every dot filled.
function fakeCanvas() {
  const fills: number[] = [];
  const radii: number[] = [];
  let strokes = 0;
  const ctx = {
    globalAlpha: 1,
    beginPath() {},
    moveTo() {},
    lineTo() {},
    stroke() {
      strokes++;
    },
    arc(_x: number, _y: number, radius: number) {
      radii.push(radius);
    },
    fill() {
      fills.push(ctx.globalAlpha);
    },
  };
  return {
    ctx: ctx as unknown as CanvasRenderingContext2D,
    fills,
    radii,
    strokes: () => strokes,
  };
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

describe("drawing at a scale", () => {
  // Dots 10px apart: linked at full size, too far apart at a tenth.
  const ROW = Array.from({ length: 5 }, (_, i) => ({
    x: i * 10,
    y: 0,
    vx: 0,
    vy: 0,
  }));

  test("draws the stars' dots smaller and links fewer of them", () => {
    const full = fakeCanvas();
    const small = fakeCanvas();

    drawField(full.ctx, ROW, null, COLORS);
    drawField(small.ctx, ROW, null, COLORS, 1, 0.05);

    expect(small.radii[0]).toBeCloseTo(full.radii[0] * 0.05);
    expect(full.strokes()).toBeGreaterThan(0);
    expect(small.strokes()).toBe(0);
  });

  test("draws the chart's dots smaller", () => {
    const full = fakeCanvas();
    const small = fakeCanvas();

    drawChart(full.ctx, POINTS, 1, "blue");
    drawChart(small.ctx, POINTS, 1, "blue", 1, 0.5);

    expect(small.radii[0]).toBeCloseTo(full.radii[0] * 0.5);
  });
});
