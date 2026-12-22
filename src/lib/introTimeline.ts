// All times are milliseconds from the start of the intro.
export const INTRO = {
  startMs: 300,
  keyMs: 45,
  keyJitterMs: 30,
  /** One cursor blink: on, then off. */
  blinkMs: 1000,
  firstRowMs: 100,
  rowGapMs: 140,
  chartDelayMs: 650,
  chartBuildMs: 950,
  // The 950ms build, then 3s to read the finished chart.
  breakDelayMs: 3950,
} as const;

/** Text typed in one go, then a pause counted in cursor blinks. */
export interface TypedSegment {
  readonly text: string;
  readonly pauseBlinks: number;
}

export interface IntroTimeline {
  /** `text` is everything typed so far. */
  readonly keys: readonly { readonly at: number; readonly text: string }[];
  /** When the cursor blinks instead of typing. */
  readonly pauses: readonly { readonly from: number; readonly to: number }[];
  readonly resultAt: number;
  readonly rowAt: readonly number[];
  readonly chartAt: number;
  readonly breakAt: number;
}

/** `random` returns [0, 1); pass a fixed one in tests. */
export function introTimeline(
  segments: readonly TypedSegment[],
  rowCount: number,
  random: () => number = Math.random,
): IntroTimeline {
  if (segments.length === 0) throw new Error("introTimeline: no segments");
  if (!Number.isInteger(rowCount) || rowCount < 0) {
    throw new Error(`introTimeline: bad row count ${rowCount}`);
  }

  const keys: { at: number; text: string }[] = [];
  const pauses: { from: number; to: number }[] = [];
  let at: number = INTRO.startMs;
  let typed = "";

  for (const { text, pauseBlinks } of segments) {
    if (text === "") throw new Error("introTimeline: empty segment");
    if (!Number.isFinite(pauseBlinks) || pauseBlinks < 0) {
      throw new Error(`introTimeline: bad pause ${pauseBlinks}`);
    }
    for (const ch of text) {
      // Enter lands with no typing delay, after the pause before it.
      if (ch !== "\n") at += INTRO.keyMs + random() * INTRO.keyJitterMs;
      typed += ch;
      keys.push({ at, text: typed });
    }
    const to = at + pauseBlinks * INTRO.blinkMs;
    pauses.push({ from: at, to });
    at = to;
  }

  const resultAt = at;
  const chartAt = resultAt + INTRO.chartDelayMs;
  return {
    keys,
    pauses,
    resultAt,
    rowAt: Array.from(
      { length: rowCount },
      (_, i) => resultAt + INTRO.firstRowMs + i * INTRO.rowGapMs,
    ),
    chartAt,
    breakAt: chartAt + INTRO.breakDelayMs,
  };
}
