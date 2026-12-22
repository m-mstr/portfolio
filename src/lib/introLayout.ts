// The terminal's size while the intro plays, at most.
export const TERMINAL_SCALE = 1.08;
// Below this the table is too small to read.
export const MIN_TERMINAL_SCALE = 0.5;
export const STACK_GAP = 16;
// The chart's labels plus a short line.
export const INTRO_CHART_MIN = 120;

type Size = { width: number; height: number };
type Stage = "typing" | "result" | "chart";

export type IntroPlacement = {
  /** The terminal's centre, from the screen's top. */
  centerY: number;
  scale: number;
  /** The chart's box from the screen's top, once it draws. */
  chart: { top: number; height: number } | null;
};

// Top and bottom margins, as a share of the screen's height; less on short screens to keep the terminal readable.
const MARGIN_SHARE = 0.15;
const SHORT_MARGIN_SHARE = 0.08;
// Matches the "short" variant in globals.css.
const SHORT_SCREEN = 500;
// Left and right: a share of the height would squeeze a phone's narrow width.
const SIDE_MARGIN = 16;

/**
 * Where the intro puts the terminal and chart, using the whole screen.
 * `terminal` is unscaled. While typing, `cut` is the hidden part at its bottom.
 */
export function placeIntro(
  stage: Stage,
  screen: Size,
  terminal: Size,
  cut = 0,
): IntroPlacement {
  const margin =
    screen.height *
    (screen.height <= SHORT_SCREEN ? SHORT_MARGIN_SHARE : MARGIN_SHARE);
  const widthFit = (screen.width - 2 * SIDE_MARGIN) / terminal.width;
  const fit = (room: number, height: number) =>
    Math.max(
      MIN_TERMINAL_SCALE,
      Math.min(TERMINAL_SCALE, widthFit, room / height),
    );

  if (stage !== "chart") {
    const scale = fit(screen.height - 2 * margin, terminal.height - cut);
    // The visible part sits centred; the cut part hangs below it.
    return {
      centerY: screen.height / 2 + (cut * scale) / 2,
      scale,
      chart: null,
    };
  }

  const scale = fit(
    screen.height - 2 * margin - STACK_GAP - INTRO_CHART_MIN,
    terminal.height,
  );
  const terminalBottom = margin + terminal.height * scale;
  const chartTop = terminalBottom + STACK_GAP;
  return {
    centerY: margin + (terminal.height * scale) / 2,
    scale,
    chart: { top: chartTop, height: screen.height - margin - chartTop },
  };
}
