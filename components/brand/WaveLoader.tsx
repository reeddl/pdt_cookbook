import { cn } from "@/lib/cn";

const BLUE = "#629cc6";
const WAVELENGTH = 50;

/**
 * A sine wave across the 100-unit-wide box plus one extra wavelength, so it
 * can slide left by exactly one wavelength and loop with no visible seam.
 */
function sineWave(midY: number, amplitude: number, phase: number) {
  const points: string[] = [];
  for (let x = 0; x <= 100 + WAVELENGTH; x += 2.5) {
    const y = midY - amplitude * Math.sin(((x + phase) / WAVELENGTH) * 2 * Math.PI);
    points.push(`${x.toFixed(1)},${y.toFixed(2)}`);
  }
  return `M${points.join(" L")}`;
}

/** Top to bottom. Each wave is a beat behind the one above, so they ripple. */
const WAVES = [
  { d: sineWave(30, 8, 0), stroke: "currentColor", delay: "0s" },
  { d: sineWave(50, 11, 12.5), stroke: BLUE, delay: "-0.3s" },
  { d: sineWave(70, 8, 25), stroke: "currentColor", delay: "-0.6s" },
];

interface WaveLoaderProps {
  label?: string;
  size?: number;
  className?: string;
}

/** Full-area loading state: three sine waves flowing left, fading at the edges. */
export function WaveLoader({ label = "Loading…", size = 72, className }: WaveLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-4 py-20", className)}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        aria-hidden="true"
        focusable="false"
        className="overflow-hidden text-text-primary"
      >
        <defs>
          <linearGradient id="pdt-wave-fade-gradient" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="white" stopOpacity="0" />
            <stop offset="0.25" stopColor="white" stopOpacity="1" />
            <stop offset="0.75" stopColor="white" stopOpacity="1" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <mask id="pdt-wave-fade" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100">
            <rect width="100" height="100" fill="url(#pdt-wave-fade-gradient)" />
          </mask>
        </defs>
        <g mask="url(#pdt-wave-fade)">
          {WAVES.map((wave) => (
            <path
              key={wave.d}
              d={wave.d}
              fill="none"
              stroke={wave.stroke}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pdt-wave"
              style={{ animationDelay: wave.delay }}
            />
          ))}
        </g>
      </svg>
      <p className="text-body-regular text-text-secondary">{label}</p>
    </div>
  );
}
