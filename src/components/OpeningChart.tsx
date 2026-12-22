const WIDTH = 1000;
const HEIGHT = 100;
const POINTS = 90;
const MAX_HOURS = 6;

// The story, not a timeline: manual reports, a big drop, a low plateau, then near zero.
// "at" is the share of the width; hours are manual reporting hours a day.
const STEPS = [
  { at: 0, hours: 5 },
  { at: 0.2, hours: 5 },
  { at: 0.28, hours: 0.5 },
  { at: 0.6, hours: 0.5 },
  { at: 0.68, hours: 0.05 },
  { at: 1, hours: 0.05 },
] as const;

function hoursAt(t: number): number {
  const i = STEPS.findIndex((step) => step.at >= t);
  if (i <= 0) return STEPS[0].hours;
  const from = STEPS[i - 1];
  const to = STEPS[i];
  const k = (t - from.at) / (to.at - from.at);
  const eased = k * k * (3 - 2 * k);
  return from.hours + (to.hours - from.hours) * eased;
}

/** Points along the story, in a 1000 x 100 box with y pointing down. */
export function reportingCurve(count: number): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const hours = hoursAt(t);
    // A slight wobble, bigger while reporting was manual (4–6 hrs).
    const wobble = Math.sin(index * 1.7) * (t < 0.2 ? 0.35 : 0.02);
    return [t * WIDTH, 96 - ((hours + wobble) / MAX_HOURS) * 92];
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
        {/* Stretches to its box; non-scaling strokes keep the line and dots even. */}
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={description}
          className="h-20 w-full overflow-visible text-accent sm:h-24"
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
