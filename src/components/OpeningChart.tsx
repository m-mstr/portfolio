const WIDTH = 1000;
const HEIGHT = 100;
const POINTS = 90;
const MAX_HOURS = 6;

// The story, not a timeline: a short manual stretch, then a long, steady fall to near zero.
const MANUAL_HOURS = 5.6;
const FLOOR_HOURS = 0.05;
// Shares of the width: the manual stretch ends, then the fall reaches the floor.
const FALL_FROM = 0.1;
const FALL_TO = 0.9;
// Above 1, the fall is steeper early and eases into the floor.
const FALL_CURVE = 1.8;

function hoursAt(t: number): number {
  if (t < FALL_FROM) return MANUAL_HOURS;
  const k = Math.min(1, (t - FALL_FROM) / (FALL_TO - FALL_FROM));
  return FLOOR_HOURS + (MANUAL_HOURS - FLOOR_HOURS) * (1 - k) ** FALL_CURVE;
}

/** Points along the story, in a 1000 x 100 box with y pointing down. */
export function reportingCurve(count: number): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    // A slight wobble, bigger while reporting was manual (4–6 hrs).
    const wobble = Math.sin(index * 1.7) * (t < FALL_FROM ? 0.3 : 0.03);
    return [t * WIDTH, 96 - ((hoursAt(t) + wobble) / MAX_HOURS) * 92];
  });
}

interface Props {
  description: string;
  startLabel: string;
  endLabel: string;
  caption: string;
}

export function OpeningChart({
  description,
  startLabel,
  endLabel,
  caption,
}: Props) {
  const points = reportingCurve(POINTS);
  const line = points.map(([x, y]) => `${x},${y}`).join(" ");

  return (
    <figure className="px-[4%] pb-16 font-mono text-[13px]">
      <p className="mb-2 font-semibold text-ink">{startLabel}</p>
      <div className="relative">
        {/* Sits just above the last dot, where the line ends. */}
        <p className="absolute right-0 bottom-3 font-semibold text-ink">
          {endLabel}
        </p>
        {/* Stretches to its box; non-scaling strokes keep the line and dots even. 96px on a 720px-tall screen, up to 220px. */}
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={description}
          className="h-[clamp(96px,46svh_-_240px,220px)] w-full overflow-visible text-accent"
        >
          <polyline
            points={line}
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            opacity={0.9}
          />
          {points.map(([x, y], index) => (
            // A zero-length round-capped line: a dot that doesn't stretch.
            <line
              key={index}
              x1={x}
              y1={y}
              x2={x}
              y2={y}
              stroke="currentColor"
              strokeWidth={5}
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>
      </div>
      <figcaption className="mt-3 text-muted">{caption}</figcaption>
    </figure>
  );
}
