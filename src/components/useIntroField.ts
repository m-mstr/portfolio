import { type RefObject, useEffect } from "react";

import { drawChart, drawField, type FieldColors } from "@/lib/drawField";
import {
  advanceCycle,
  CYCLE,
  gatherPoints,
  type Phase,
  startCycle,
} from "@/lib/fieldCycle";
import { INTRO } from "@/lib/introTimeline";
import { getMotion, subscribeMotion } from "@/lib/motion";
import {
  burst,
  chartPoints,
  type Particle,
  type Point,
  stepField,
} from "@/lib/pointField";

const POINTS = 90;
const MAX_PIXEL_RATIO = 2;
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
function pointsOverChart(section: HTMLElement, chart: HTMLElement | null) {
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
  return chartPoints(box, POINTS);
}

/** Draws the chart building, then the loop of field and chart. Runs only while the hero is on screen. */
export function useIntroField(
  stage: "chart" | "done" | null,
  startsAsChart: boolean,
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
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      points = pointsOverChart(section, chartRef.current);
    };
    resize();

    let colors = readColors(section);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      colors = readColors(section);
    };
    scheme.addEventListener("change", onScheme);

    let cycle = startCycle(startsAsChart);
    let particles: Particle[] =
      stage === "done" && cycle.phase === "field"
        ? burst(points, Math.random)
        : [];
    let gatherFrom: Point[] = [];
    // data-field="chart" shows the chart's labels (globals.css).
    const showLabels = (isShown: boolean) => {
      if (isShown) section.dataset.field = "chart";
      else delete section.dataset.field;
    };
    showLabels(stage === "done" && cycle.phase === "hold");
    const enter = (phase: Phase) => {
      if (phase === "field") particles = burst(points, Math.random);
      if (phase === "gather") gatherFrom = particles;
      showLabels(phase === "hold");
    };
    const floor = () => Math.max(...points.map((p) => p.y));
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
        );
      } else if (cycle.phase === "hold") {
        drawChart(ctx, points, 1, colors.accent);
      } else if (cycle.phase === "gather") {
        const t = cycle.elapsed / CYCLE.gatherMs;
        const chartShare = Math.max(
          0,
          (t - CROSSFADE_FROM) / (1 - CROSSFADE_FROM),
        );
        particles = gatherPoints(gatherFrom, points, t);
        drawField(ctx, particles, null, colors, 1 - chartShare);
        if (chartShare > 0)
          drawChart(ctx, points, 1, colors.accent, chartShare);
      } else {
        if (!isFrozen) {
          particles = stepField(
            particles,
            { width, floor: floor() },
            pointerRef.current,
            Math.random,
          );
        }
        drawField(ctx, particles, isFrozen ? null : pointerRef.current, colors);
      }
      frame = isOnScreen && !isFrozen ? requestAnimationFrame(draw) : 0;
    };
    frame = requestAnimationFrame(draw);

    const unsubscribe = subscribeMotion(() => {
      isFrozen = getMotion() === "off";
      if (!isFrozen && isOnScreen && !frame)
        frame = requestAnimationFrame(draw);
    });
    const resizer = new ResizeObserver(() => {
      resize();
      if (isFrozen) draw(performance.now());
    });
    resizer.observe(section);
    const watcher = new IntersectionObserver(([entry]) => {
      isOnScreen = entry.isIntersecting;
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
  }, [stage, startsAsChart, sectionRef, canvasRef, chartRef, pointerRef]);
}
