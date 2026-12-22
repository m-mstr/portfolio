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
    <figure className="group flex flex-1 flex-col justify-center px-[4%] pt-[clamp(6px,2.5svh,32px)] pb-[clamp(8px,3svh,48px)] font-mono short:pt-1 short:pb-1 text-[clamp(11px,1.6svh,13px)]">
      <p className="mb-2 font-semibold text-ink short:mb-1">{startLabel}</p>
      {/* Takes the height the hero has left, within limits; no limit while the intro lifts it (data-lifted). */}
      <div className="relative min-h-10 flex-1 basis-0 sm:max-h-[40svh] group-data-lifted:max-h-none">
        {/* Sits just above the last dot: the line ends about 5% up from the bottom. */}
        <p className="absolute right-0 bottom-[calc(5%+8px)] font-semibold text-ink">
          {endLabel}
        </p>
        {/* Stretches to its box; non-scaling strokes keep the line and dots even. */}
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={description}
          className="absolute inset-0 size-full overflow-visible text-accent"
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
      <figcaption className="mt-3 text-muted short:mt-1">{caption}</figcaption>
    </figure>
  );
}
