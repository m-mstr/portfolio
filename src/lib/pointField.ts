import { reportingCurve } from "@/components/OpeningChart";

// Speeds are pixels per frame.
export const FIELD = {
  // How far a point travels in the break, as a share of the box's height. Set from a 3440x1300 screen
  // (box 622px tall), where 39px to 98px looked right: the same look on every screen.
  reachMin: 0.063,
  reachRange: 0.095,
  damping: 0.98,
  pullRadius: 200,
  pull: 0.03,
  /** Below this speed a point gets a small random nudge. */
  restSpeed: 0.15,
  nudge: 0.06,
  wrapMargin: 10,
  linkDistance: 110,
  pointerDistance: 160,
} as const;

export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Particle extends Point {
  readonly vx: number;
  readonly vy: number;
}

export interface Box {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const STARS = {
  /** At the baseline width, and the most any width gets. */
  max: 350,
  /** The stars are also the chart's dots: fewer and the line turns jagged. */
  min: 40,
} as const;

/** The star box on a 3440x1300 screen, where the stars are drawn at full size. */
export const STAR_BASELINE = { width: 3440, height: 622 } as const;

// Smaller boxes draw their stars this much bigger than their size alone gives, or phones get specks.
const SMALL_BOX_BOOST = 3;

const areaShare = (box: { width: number; height: number }) =>
  (box.width * box.height) / (STAR_BASELINE.width * STAR_BASELINE.height);

/** How big the stars are drawn: 1 at the baseline box. The square root shrinks them by the box's area, not just one side. */
export function starScale(box: { width: number; height: number }): number {
  const scale = Math.sqrt(areaShare(box));
  return scale >= 1 ? scale : Math.min(1, scale * SMALL_BOX_BOOST);
}

// The count follows width only. From this width up, it's in proportion to the baseline's; narrower gets extra.
const BOOST_BELOW_WIDTH = 1920;
// How fast the extra grows as the width shrinks: about 2.5x at 390px.
const BOOST_CURVE = 0.58;

export function starCount(width: number): number {
  const share = width / STAR_BASELINE.width;
  const boost = Math.max(1, (BOOST_BELOW_WIDTH / width) ** BOOST_CURVE);
  const count = Math.round(STARS.max * share * boost);
  return Math.min(STARS.max, Math.max(STARS.min, count));
}

// reportingCurve draws in a 1000 x 100 box.
export function chartPoints(box: Box, count: number): Point[] {
  return reportingCurve(count).map(([x, y]) => ({
    x: box.left + (x / 1000) * box.width,
    y: box.top + (y / 100) * box.height,
  }));
}

export function burst(
  points: readonly Point[],
  random: () => number,
  boxHeight: number,
): Particle[] {
  // Slowed by damping every frame, a point travels speed * damping / (1 - damping) in all.
  const perPixel = (1 - FIELD.damping) / FIELD.damping;
  return points.map((p) => {
    const angle = random() * 2 * Math.PI;
    const reach = boxHeight * (FIELD.reachMin + random() * FIELD.reachRange);
    const speed = reach * perPixel;
    return {
      ...p,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
    };
  });
}

function wrapX(x: number, width: number): number {
  if (x < -FIELD.wrapMargin) return width + FIELD.wrapMargin;
  if (x > width + FIELD.wrapMargin) return -FIELD.wrapMargin;
  return x;
}

// Points stay between ceiling and floor: one that crosses either bounces back in.
function bounceY(
  y: number,
  vy: number,
  ceiling: number,
  floor: number,
): { y: number; vy: number } {
  if (y < ceiling)
    return { y: Math.min(floor, 2 * ceiling - y), vy: Math.abs(vy) };
  if (y > floor)
    return { y: Math.max(ceiling, 2 * floor - y), vy: -Math.abs(vy) };
  return { y, vy };
}

export interface FieldArea {
  readonly width: number;
  /** The box's top: the bottom of the hero's text and terminal. */
  readonly ceiling: number;
  /** The box's bottom: the bottom of the hero. */
  readonly floor: number;
  /** How big the stars are drawn (starScale); the pointer's pull reaches as far in proportion. */
  readonly scale?: number;
}

export function stepField(
  particles: readonly Particle[],
  area: FieldArea,
  pointer: Point | null,
  random: () => number,
): Particle[] {
  return particles.map((p) => {
    let { vx, vy } = p;
    if (pointer) {
      const dx = pointer.x - p.x;
      const dy = pointer.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < FIELD.pullRadius * (area.scale ?? 1)) {
        vx += (dx / d) * FIELD.pull;
        vy += (dy / d) * FIELD.pull;
      }
    }
    vx *= FIELD.damping;
    vy *= FIELD.damping;
    if (Math.hypot(vx, vy) < FIELD.restSpeed) {
      vx += (random() - 0.5) * FIELD.nudge;
      vy += (random() - 0.5) * FIELD.nudge;
    }
    const bounced = bounceY(p.y + vy, vy, area.ceiling, area.floor);
    return {
      x: wrapX(p.x + vx, area.width),
      y: bounced.y,
      vx,
      vy: bounced.vy,
    };
  });
}

// About four seconds of frames: long enough for a burst to slow to a drift.
const SETTLE_STEPS = 240;

/** The field as it looks a few seconds after a burst, without drawing it. */
export function settleField(
  particles: readonly Particle[],
  area: FieldArea,
  random: () => number,
): Particle[] {
  let settled = [...particles];
  for (let i = 0; i < SETTLE_STEPS; i++)
    settled = stepField(settled, area, null, random);
  return settled;
}

export interface Link {
  readonly a: number;
  readonly b: number;
  /** 1 when touching, 0 at the limit. */
  readonly strength: number;
}

export function links(points: readonly Point[], maxDistance: number): Link[] {
  const out: Link[] = [];
  for (let a = 0; a < points.length; a++) {
    for (let b = a + 1; b < points.length; b++) {
      const d = Math.hypot(
        points[a].x - points[b].x,
        points[a].y - points[b].y,
      );
      if (d < maxDistance) out.push({ a, b, strength: 1 - d / maxDistance });
    }
  }
  return out;
}
