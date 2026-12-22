import type { Particle, Point } from "./pointField";

/** The loop after the intro: stars, gather back into the chart, hold it, burst again. */
export const CYCLE = {
  /** A return visit: the chart is already showing, then bursts. */
  arrivalHoldMs: 3000,
  fieldMs: 10_000,
  gatherMs: 1500,
  holdMs: 5000,
} as const;

export type Phase = "hold" | "field" | "gather";

export interface CycleState {
  readonly phase: Phase;
  readonly elapsed: number;
  readonly holdMs: number;
}

export function startCycle(startsAsChart: boolean): CycleState {
  return startsAsChart
    ? { phase: "hold", elapsed: 0, holdMs: CYCLE.arrivalHoldMs }
    : { phase: "field", elapsed: 0, holdMs: CYCLE.holdMs };
}

const NEXT: Record<Phase, Phase> = {
  hold: "field",
  field: "gather",
  gather: "hold",
};

function phaseMs(state: CycleState): number {
  if (state.phase === "hold") return state.holdMs;
  return state.phase === "field" ? CYCLE.fieldMs : CYCLE.gatherMs;
}

/** `entered` names the phase just started, so the caller can burst or gather once. */
export function advanceCycle(
  state: CycleState,
  dt: number,
): { state: CycleState; entered: Phase | null } {
  const elapsed = state.elapsed + dt;
  if (elapsed < phaseMs(state)) {
    return { state: { ...state, elapsed }, entered: null };
  }
  const phase = NEXT[state.phase];
  return {
    state: { phase, elapsed: 0, holdMs: CYCLE.holdMs },
    entered: phase,
  };
}

const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Each star on its way back to its spot on the chart; `t` runs 0 to 1. */
export function gatherPoints(
  from: readonly Point[],
  to: readonly Point[],
  t: number,
): Particle[] {
  const e = easeInOut(Math.min(1, Math.max(0, t)));
  return from.map((p, i) => ({
    x: p.x + (to[i].x - p.x) * e,
    y: p.y + (to[i].y - p.y) * e,
    vx: 0,
    vy: 0,
  }));
}

/** How far each star's start (the intro's stretched chart) sits from its place in the box. */
export function offsetsBetween(
  from: readonly Point[],
  to: readonly Point[],
): Point[] {
  return from.map((p, i) => ({ x: p.x - to[i].x, y: p.y - to[i].y }));
}

/** Stars drawn shifted by their offsets, which ease to nothing as `t` runs 0 to 1. */
export function glideHome(
  particles: readonly Particle[],
  offsets: readonly Point[],
  t: number,
): Particle[] {
  const left = 1 - easeInOut(Math.min(1, Math.max(0, t)));
  return particles.map((p, i) => ({
    ...p,
    x: p.x + offsets[i].x * left,
    y: p.y + offsets[i].y * left,
  }));
}
