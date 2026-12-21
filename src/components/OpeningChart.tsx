const WIDTH = 1000;
const HEIGHT = 100;
const POINTS = 90;
// Steepness of the drop; higher falls faster at the start.
const DECAY = 4.2;

/** Points falling fast then levelling off, with a slight wobble. */
export function decayCurve(count: number): [number, number][] {
  return Array.from({ length: count }, (_, index) => {
    const t = index / (count - 1);
    const fall = (1 - Math.exp(-DECAY * t)) / (1 - Math.exp(-DECAY));
    return [t * WIDTH, 4 + fall * 92 + Math.sin(index * 1.7) * 2.4];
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
  const points = decayCurve(POINTS);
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
