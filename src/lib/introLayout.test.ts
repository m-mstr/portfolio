import { describe, expect, test } from "vitest";

import {
  INTRO_CHART_MIN,
  MIN_TERMINAL_SCALE,
  placeIntro,
  STACK_GAP,
  TERMINAL_SCALE,
} from "./introLayout";

const PHONE = { width: 360, height: 740 };
const DESKTOP = { width: 1440, height: 900 };
// Margins: 15% of the screen height, top and bottom.
const PHONE_MARGIN = 111;
const DESKTOP_MARGIN = 135;

describe("placeIntro", () => {
  test("centres the terminal on the screen while it types, at most at its full size", () => {
    const place = placeIntro("typing", DESKTOP, { width: 520, height: 300 });

    expect(place.scale).toBe(TERMINAL_SCALE);
    expect(place.centerY).toBe(450);
    expect(place.chart).toBeNull();
  });

  test("centres only the typed part while the rest is cut off", () => {
    const place = placeIntro(
      "typing",
      DESKTOP,
      { width: 520, height: 300 },
      200,
    );

    expect(place.centerY).toBeCloseTo(450 + (200 * TERMINAL_SCALE) / 2);
  });

  test("scales the terminal to fit the screen's width on a phone", () => {
    const place = placeIntro("result", PHONE, { width: 320, height: 260 });

    // Phone sides get a small fixed margin: 15% of the height would squeeze the width.
    expect(place.scale).toBeCloseTo((360 - 2 * 16) / 320);
    expect(place.centerY).toBe(370);
  });

  test("puts the terminal at the top margin once the chart starts, and the chart below it down to the bottom margin", () => {
    const place = placeIntro("chart", PHONE, { width: 320, height: 260 });
    const terminalBottom = PHONE_MARGIN + 260 * place.scale;

    expect(place.centerY).toBeCloseTo(PHONE_MARGIN + (260 * place.scale) / 2);
    expect(place.chart!.top).toBeCloseTo(terminalBottom + STACK_GAP);
    expect(place.chart!.top + place.chart!.height).toBeCloseTo(
      740 - PHONE_MARGIN,
    );
  });

  test("uses the same rule on a desktop", () => {
    const place = placeIntro("chart", DESKTOP, { width: 520, height: 300 });

    expect(place.scale).toBe(TERMINAL_SCALE);
    expect(place.chart!.top + place.chart!.height).toBeCloseTo(
      900 - DESKTOP_MARGIN,
    );
  });

  test("shrinks the terminal on a short screen to leave the chart its minimum", () => {
    const short = { width: 844, height: 390 };
    const place = placeIntro("chart", short, { width: 400, height: 260 });

    expect(place.chart!.height).toBeCloseTo(INTRO_CHART_MIN);
    expect(place.scale).toBeLessThan(1);
  });

  test("uses 8% margins on short screens (500px tall or less), to keep the terminal readable", () => {
    const short = { width: 740, height: 360 };
    const place = placeIntro("chart", short, { width: 400, height: 200 });

    expect(place.centerY - (200 * place.scale) / 2).toBeCloseTo(360 * 0.08);
    expect(place.chart!.top + place.chart!.height).toBeCloseTo(360 * 0.92);
  });

  test("never shrinks the terminal below half size", () => {
    const tiny = { width: 844, height: 200 };
    const place = placeIntro("chart", tiny, { width: 400, height: 260 });

    expect(place.scale).toBe(MIN_TERMINAL_SCALE);
  });
});
