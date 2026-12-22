import { FIELD, links, type Particle, type Point } from "./pointField";

export interface FieldColors {
  readonly accent: string;
  readonly dot: string;
}

// Each dot fades and drops in over this many dots' worth of progress.
const FADE_SPAN = 6;
const DROP_PX = 14;
const CHART_DOT_RADIUS = 2.5;
const FIELD_DOT_RADIUS = 1.8;
const LINK_ALPHA = 0.35;
const POINTER_ALPHA = 0.7;

/** `progress` runs 0 to 1 as the chart draws left to right. `scale` sizes the line and dots (starScale). */
export function drawChart(
  ctx: CanvasRenderingContext2D,
  points: readonly Point[],
  progress: number,
  color: string,
  opacity = 1,
  scale = 1,
): void {
  const reached = progress * points.length;
  const shown = Math.min(points.length, Math.floor(reached));
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2 * scale;
  ctx.lineJoin = "round";
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  for (let i = 0; i < shown; i++) {
    if (i === 0) ctx.moveTo(points[i].x, points[i].y);
    else ctx.lineTo(points[i].x, points[i].y);
  }
  ctx.stroke();
  for (let i = 0; i < shown; i++) {
    // Complete, every dot is in: the last few would otherwise stay mid-fade.
    const fade = progress >= 1 ? 1 : Math.min(1, (reached - i) / FADE_SPAN);
    ctx.globalAlpha = fade * opacity;
    ctx.beginPath();
    ctx.arc(
      points[i].x,
      points[i].y - (1 - fade) * DROP_PX * scale,
      CHART_DOT_RADIUS * scale,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function line(ctx: CanvasRenderingContext2D, a: Point, b: Point): void {
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

export function drawField(
  ctx: CanvasRenderingContext2D,
  particles: readonly Particle[],
  pointer: Point | null,
  colors: FieldColors,
  opacity = 1,
  scale = 1,
): void {
  const pointerDistance = FIELD.pointerDistance * scale;
  ctx.lineWidth = scale;
  ctx.strokeStyle = colors.dot;
  for (const { a, b, strength } of links(
    particles,
    FIELD.linkDistance * scale,
  )) {
    ctx.globalAlpha = strength * LINK_ALPHA * opacity;
    line(ctx, particles[a], particles[b]);
  }
  if (pointer) {
    ctx.strokeStyle = colors.accent;
    for (const p of particles) {
      const d = Math.hypot(pointer.x - p.x, pointer.y - p.y);
      if (d >= pointerDistance) continue;
      ctx.globalAlpha = (1 - d / pointerDistance) * POINTER_ALPHA * opacity;
      line(ctx, p, pointer);
    }
  }
  ctx.globalAlpha = opacity;
  ctx.fillStyle = colors.dot;
  for (const p of particles) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, FIELD_DOT_RADIUS * scale, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}
