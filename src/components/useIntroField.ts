import { type RefObject, useEffect } from "react";

import { drawChart, drawField, type FieldColors } from "@/lib/drawField";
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

/** Draws the chart building, then the field it bursts into. Runs only while the hero is on screen. */
export function useIntroField(
  stage: "chart" | "done" | null,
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
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
      width = section.clientWidth;
      height = section.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    resize();

    let colors = readColors(section);
    const scheme = matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      colors = readColors(section);
    };
    scheme.addEventListener("change", onScheme);

    const points = pointsOverChart(section, chartRef.current);
    let particles: Particle[] =
      stage === "done" ? burst(points, Math.random) : [];
    const floor = Math.max(...points.map((p) => p.y));
    const start = performance.now();
    let frame = 0;
    let isOnScreen = true;
    // Motion off: the dots hold still, redrawn only when the canvas is resized.
    let isFrozen = getMotion() === "off";

    const draw = (now: number) => {
      ctx.clearRect(0, 0, width, height);
      if (stage === "chart") {
        drawChart(
          ctx,
          points,
          Math.min(1, (now - start) / INTRO.chartBuildMs),
          colors.accent,
        );
      } else {
        if (!isFrozen) {
          particles = stepField(
            particles,
            { width, floor },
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
      ctx.clearRect(0, 0, width, height);
    };
  }, [stage, sectionRef, canvasRef, chartRef, pointerRef]);
}
