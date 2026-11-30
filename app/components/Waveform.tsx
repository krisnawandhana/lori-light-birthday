import { useId } from "react";

/*
  The identity motif (Part 3, Levers). Lori sings underwater, so one curve does
  both jobs: read as a water surface, read as an audio waveform. It appears as a
  section divider and, in bar form, wherever singing is literally the subject.
  Repeating this one shape is what makes the page belong to her specifically
  rather than to any ocean-themed template.
*/

export function WaveDivider({
  flip = false,
  className = "",
}: {
  flip?: boolean;
  className?: string;
}) {
  /* The divider renders more than once, so its gradient id must be unique per instance. */
  const gradientId = useId();

  return (
    <div
      aria-hidden="true"
      data-reveal="wave"
      className={`pointer-events-none w-full overflow-hidden leading-[0] ${className}`}
      style={flip ? { transform: "rotate(180deg)" } : undefined}
    >
      <svg
        viewBox="0 0 1440 70"
        preserveAspectRatio="none"
        className="block h-[46px] w-full sm:h-[70px]"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#c9aef0" stopOpacity="0" />
            <stop offset="28%" stopColor="#c9aef0" stopOpacity="0.55" />
            <stop offset="72%" stopColor="#bfe2f4" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#bfe2f4" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/*
          Only the open curve. The old path closed down the sides and along the
          bottom edge, which stroked a faint half-clipped line under every
          divider. pathLength="1" lets the reveal draw it with a 0 to 1 dash.
        */}
        <path
          d="M0 34 C 120 6, 216 62, 336 40 S 552 4, 672 30 S 888 66, 1008 42 S 1224 8, 1344 32 L 1440 38"
          pathLength={1}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

/*
  Bar heights are a fixed pattern, not random: a random set re-rolls on every
  render and the shape stops being recognisable as a signature.
*/
const BARS = [
  0.32, 0.58, 0.9, 0.46, 0.74, 1, 0.52, 0.28, 0.66, 0.94, 0.4, 0.8, 0.34, 0.6,
  0.86, 0.44,
];

export function SoundBars({
  animated = false,
  bars = BARS.length,
  className = "",
}: {
  animated?: boolean;
  /* Fewer bars for small places, like the music button; always the same opening heights. */
  bars?: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[3px] ${className}`}
    >
      {BARS.slice(0, bars).map((h, i) => (
        <span
          key={i}
          className="w-[3px] origin-bottom rounded-full bg-lilac/70"
          style={{
            height: `${Math.round(h * 100)}%`,
            animation: animated
              ? `sing ${900 + (i % 5) * 190}ms ease-in-out ${i * 55}ms infinite`
              : undefined,
          }}
        />
      ))}
    </span>
  );
}
