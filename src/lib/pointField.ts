import { reportingCurve } from "@/components/OpeningChart";

// Speeds are pixels per frame.
export const FIELD = {
  burstMin: 2,
  burstRange: 2.5,
  /** Radians of random spread either side of straight up. */
  burstSpread: 0.6,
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

// reportingCurve draws in a 1000 x 100 box.
export function chartPoints(box: Box, count: number): Point[] {
  return reportingCurve(count).map(([x, y]) => ({
    x: box.left + (x / 1000) * box.width,
    y: box.top + (y / 100) * box.height,
  }));
}

/** Every point heads up, fanned a little either way, so neighbours stay linked. */
export function burst(
  points: readonly Point[],
  random: () => number,
): Particle[] {
  return points.map((p) => {
    const angle = (random() - 0.5) * 2 * FIELD.burstSpread;
    const speed = FIELD.burstMin + random() * FIELD.burstRange;
    return {
      ...p,
      vx: Math.sin(angle) * speed,
      vy: -Math.cos(angle) * speed,
    };
  });
}

function wrapX(x: number, width: number): number {
  if (x < -FIELD.wrapMargin) return width + FIELD.wrapMargin;
  if (x > width + FIELD.wrapMargin) return -FIELD.wrapMargin;
  return x;
}

// Nothing goes below the floor: past it, back in at the top; off the top, back along the floor.
function wrapY(y: number, floor: number): number {
  if (y > floor) return -FIELD.wrapMargin;
  if (y < -FIELD.wrapMargin) return floor;
  return y;
}

export interface FieldArea {
  readonly width: number;
  /** The lowest y any point may have: the chart's lowest dot. */
  readonly floor: number;
}

/** One frame: pull toward the pointer, slow down, move, wrap at the edges. */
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
      if (d > 1 && d < FIELD.pullRadius) {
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
    return {
      x: wrapX(p.x + vx, area.width),
      y: wrapY(p.y + vy, area.floor),
      vx,
      vy,
    };
  });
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
