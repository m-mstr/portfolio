import { describe, expect, test } from "vitest";

import { INTRO, introTimeline } from "./introTimeline";

const SEGMENTS = [
  { text: "select", pauseBlinks: 1.5 },
  { text: " name, role, focus", pauseBlinks: 1.5 },
  { text: "\nfrom me;", pauseBlinks: 1 },
];
const fixed = (n: number) => () => n;

describe("introTimeline", () => {
  test("types the whole query one key at a time", () => {
    const { keys } = introTimeline(SEGMENTS, 3, fixed(0));

    expect(keys[0].text).toBe("s");
    expect(keys.at(-1)?.text).toBe("select name, role, focus\nfrom me;");
    expect(keys).toHaveLength(33);
  });

  test("starts after the opening delay and keeps each key within the jitter", () => {
    const slow = introTimeline(SEGMENTS, 3, fixed(0.999)).keys;
    const fast = introTimeline(SEGMENTS, 3, fixed(0)).keys;

    expect(fast[0].at).toBe(INTRO.startMs + INTRO.keyMs);
    expect(fast[1].at - fast[0].at).toBe(INTRO.keyMs);
    expect(slow[1].at - slow[0].at).toBeLessThan(
      INTRO.keyMs + INTRO.keyJitterMs,
    );
  });

  test("a line break appears with no typing delay", () => {
    const { keys, pauses } = introTimeline(SEGMENTS, 3, fixed(0));
    const lineBreak = keys.find((k) => k.text.endsWith("\n"));

    expect(lineBreak?.at).toBe(pauses[1].to);
  });

  test("pauses after each segment for its number of blinks", () => {
    const { keys, pauses } = introTimeline(SEGMENTS, 3, fixed(0));

    expect(pauses).toHaveLength(3);
    expect(pauses[0].from).toBe(keys[5].at);
    expect(pauses.map((p) => p.to - p.from)).toEqual([
      1.5 * INTRO.blinkMs,
      1.5 * INTRO.blinkMs,
      INTRO.blinkMs,
    ]);
  });

  test("shows the result, rows, chart and break in order after the last pause", () => {
    const t = introTimeline(SEGMENTS, 3, fixed(0));

    expect(t.resultAt).toBe(t.pauses[2].to);
    expect(t.rowAt).toEqual(
      [0, 1, 2].map((i) => t.resultAt + INTRO.firstRowMs + i * INTRO.rowGapMs),
    );
    expect(t.chartAt).toBe(t.resultAt + INTRO.chartDelayMs);
    expect(t.breakAt).toBe(t.chartAt + INTRO.breakDelayMs);
  });

  test("matches the tuned total: the break lands at 10.34s at the fastest typing", () => {
    expect(introTimeline(SEGMENTS, 3, fixed(0)).breakAt).toBe(10340);
  });

  test("rejects input that would give a broken schedule", () => {
    expect(() => introTimeline([], 3)).toThrow();
    expect(() => introTimeline([{ text: "", pauseBlinks: 1 }], 3)).toThrow();
    expect(() => introTimeline([{ text: "a", pauseBlinks: -1 }], 3)).toThrow();
    expect(() =>
      introTimeline([{ text: "a", pauseBlinks: Number.NaN }], 3),
    ).toThrow();
    expect(() => introTimeline(SEGMENTS, -1)).toThrow();
  });
});
