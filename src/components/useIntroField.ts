import { type RefObject, useEffect } from "react";

import { drawChart, drawField, type FieldColors } from "@/lib/drawField";
import {
  advanceCycle,
  CYCLE,
  gatherPoints,
  glideHome,
  offsetsBetween,
  type Phase,
  startCycle,
} from "@/lib/fieldCycle";
import { INTRO } from "@/lib/introTimeline";
import { getMotion, subscribeMotion } from "@/lib/motion";
import { isOnScreenNow } from "@/lib/onScreen";
import {
  burst,
  chartPoints,
  type Particle,
  type Point,
  stepField,
  settleField,
  starCount,
  starScale,
} from "@/lib/pointField";

const MAX_PIXEL_RATIO = 2;
// After the intro the stars glide from the stretched chart to the box with the terminal (globals.css: 900ms).
const GLIDE_MS = 900;
// Longest step the loop's clock takes, so time off screen or frozen doesn't count.
const MAX_STEP_MS = 100;
// Share of the gather after which the stars fade into the blue chart.
const CROSSFADE_FROM = 0.85;

function readColors(el: HTMLElement): FieldColors {
  const style = getComputedStyle(el);
  return {
    accent: style.getPropertyValue("--accent").trim(),
    dot: style.getPropertyValue("--dot").trim(),
  };
}

/** The chart's dots, placed over the static chart's line, in section coordinates. */
function pointsOverChart(
  section: HTMLElement,
  chart: HTMLElement | null,
  count: number,
) {
  const s = section.getBoundingClientRect();
  const r = chart?.querySelector("svg")?.getBoundingClientRect();
  const box = r
    ? {
        left: r.left - s.left,
        top: r.top - s.top,
        width: r.width,
        height: r.height,
      }
    : {
        left: s.width * 0.04,
        top: s.height - 130,
        width: s.width * 0.92,
        height: 100,
      };
  return chartPoints(box, count);
}

/** Measures the chart where it sits in the hero, with the intro's stretch (OpeningIntro.tsx) undone for the read. */
function unlifted<T>(chart: HTMLElement | null, measure: () => T): T {
  const figure = chart?.firstElementChild as HTMLElement | null | undefined;
  if (!figure || figure.dataset.lifted === undefined) return measure();
  const style = figure.getAttribute("style") ?? "";
  figure.removeAttribute("style");
  delete figure.dataset.lifted;
  try {
    return measure();
  } finally {
    // Put back before the browser paints, so nothing flickers.
    figure.setAttribute("style", style);
    figure.dataset.lifted = "";
  }
}

/**
 * How the loop begins: the chart then a burst (hero on screen), a burst (after the intro),
 * or stars already drifting (the page arrived further down, so the burst would play unseen).
 */
export type FieldStart = "chart" | "burst" | "settled";

/** Draws the chart building, then the loop of field and chart. Runs only while the hero is on screen. */
export function useIntroField(
  stage: "chart" | "done" | null,
  fieldStart: FieldStart,
  sectionRef: RefObject<HTMLElement | null>,
  canvasRef: RefObject<HTMLCanvasElement | null>,
  chartRef: RefObject<HTMLElement | null>,
  pointerRef: RefObject<Point | null>,
): void {
  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!stage || !section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let points: Point[] = [];
    // The stars' box: from the bottom of the hero's text and terminal (the chart's slot) to the hero's bottom.
    let ceiling = 0;
    // How big the stars are drawn: 1 on a 3440x1300 screen (starScale).
    let scale = 1;
    // Set at the break after the intro: how far each star starts from its place in the box.
    // Kept through a resize: gliding from a slightly stale spot beats a jump.
    let glideOffsets: Point[] | null = null;
    // The gather's stars and their spots on the chart, paired one to one: a resize can't change how many.
    let gatherFrom: Point[] = [];
    let gatherTo: Point[] = [];
    /** Re-measures; true if the canvas changed size, which also wipes it. */
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      width = section.clientWidth;
      height = section.clientHeight;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      const isNewSize =
        canvas.width !== pixelWidth || canvas.height !== pixelHeight;
      if (isNewSize) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
      ceiling = chartRef.current
        ? chartRef.current.getBoundingClientRect().top -
          section.getBoundingClientRect().top
        : 0;
      const count = starCount(width);
      scale = starScale({ width, height: height - ceiling });
      const measure = () => pointsOverChart(section, chartRef.current, count);
      // The intro's chart builds where it's stretched to; the stars live in the box.
      points =
        stage === "done" ? unlifted(chartRef.current, measure) : measure();
      if (gatherFrom.length)
        gatherTo = pointsOverChart(
          section,
          chartRef.current,
          gatherFrom.length,
        );
      return isNewSize;
    };
    resize();

    let colors = readColors(section);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      colors = readColors(section);
    };
    scheme.addEventListener("change", onScheme);

    let cycle = startCycle(fieldStart === "chart");
    let particles: Particle[] = [];
    if (stage === "done" && fieldStart === "burst") {
      particles = burst(points, Math.random, height - ceiling);
      glideOffsets = offsetsBetween(
        pointsOverChart(section, chartRef.current, points.length),
        points,
      );
    }
    if (stage === "done" && fieldStart === "settled")
      particles = settleField(
        burst(points, Math.random, height - ceiling),
        { width, ceiling, floor: height, scale },
        Math.random,
      );
    // data-field="chart" shows the chart's labels (globals.css).
    const showLabels = (isShown: boolean) => {
      if (isShown) section.dataset.field = "chart";
      else delete section.dataset.field;
    };
    showLabels(stage === "done" && cycle.phase === "hold");
    const enter = (phase: Phase) => {
      if (phase === "field")
        particles = burst(points, Math.random, height - ceiling);
      gatherFrom = phase === "gather" ? particles : [];
      // Measured again: during the intro the chart may have been lifted. One spot per star, even after a resize.
      if (phase === "gather")
        gatherTo = points = pointsOverChart(
          section,
          chartRef.current,
          particles.length,
        );
      showLabels(phase === "hold");
    };
    const start = performance.now();
    let last = start;
    let frame = 0;
    let isOnScreen = true;
    // Motion off: the dots hold still, redrawn only when the canvas is resized.
    let isFrozen = getMotion() === "off";

    const draw = (now: number) => {
      const dt = Math.min(now - last, MAX_STEP_MS);
      last = now;
      ctx.clearRect(0, 0, width, height);
      if (stage === "done" && !isFrozen) {
        const next = advanceCycle(cycle, dt);
        cycle = next.state;
        if (next.entered) enter(next.entered);
      }
      if (stage === "chart") {
        drawChart(
          ctx,
          points,
          Math.min(1, (now - start) / INTRO.chartBuildMs),
          colors.accent,
          1,
          scale,
        );
      } else if (cycle.phase === "hold") {
        drawChart(ctx, points, 1, colors.accent, 1, scale);
      } else if (cycle.phase === "gather") {
        const t = cycle.elapsed / CYCLE.gatherMs;
        const chartShare = Math.max(
          0,
          (t - CROSSFADE_FROM) / (1 - CROSSFADE_FROM),
        );
        particles = gatherPoints(gatherFrom, gatherTo, t);
        drawField(ctx, particles, null, colors, 1 - chartShare, scale);
        if (chartShare > 0)
          drawChart(ctx, points, 1, colors.accent, chartShare, scale);
      } else {
        if (!isFrozen) {
          particles = stepField(
            particles,
            { width, ceiling, floor: height, scale },
            pointerRef.current,
            Math.random,
          );
        }
        const glide = (now - start) / GLIDE_MS;
        const drawn =
          glideOffsets && glide < 1
            ? glideHome(particles, glideOffsets, glide)
            : particles;
        drawField(
          ctx,
          drawn,
          isFrozen ? null : pointerRef.current,
          colors,
          1,
          scale,
        );
      }
      frame = isOnScreen && !isFrozen ? requestAnimationFrame(draw) : 0;
    };
    // Drawn at once: waiting a frame would show the canvas blank between the intro's chart and the stars.
    draw(performance.now());

    const unsubscribe = subscribeMotion(() => {
      isFrozen = getMotion() === "off";
      if (!isFrozen && isOnScreen && !frame)
        frame = requestAnimationFrame(draw);
    });
    // Reports arrive after the frame's drawing, before it shows: a wiped canvas is redrawn at once.
    const resizer = new ResizeObserver(() => {
      if (!resize()) return;
      cancelAnimationFrame(frame);
      draw(performance.now());
    });
    resizer.observe(section);
    const watcher = new IntersectionObserver((entries) => {
      isOnScreen = isOnScreenNow(entries);
      if (isOnScreen && !frame) frame = requestAnimationFrame(draw);
    });
    watcher.observe(section);

    return () => {
      unsubscribe();
      cancelAnimationFrame(frame);
      resizer.disconnect();
      watcher.disconnect();
      scheme.removeEventListener("change", onScheme);
      showLabels(false);
      ctx.clearRect(0, 0, width, height);
    };
  }, [stage, fieldStart, sectionRef, canvasRef, chartRef, pointerRef]);
}
