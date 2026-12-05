"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";

const BLUE = "#629cc6";
const DEEP_BLUE = "#2f5f8f";

/**
 * Nine thin, see-through sine waves laid over one another on a shared centre
 * line, the same layered look as the risk models app's Run animation. Each
 * has its own frequency, speed and phase plus a faster second harmonic, so
 * they weave in and out of each other, and every wave tapers to nothing at
 * the left and right edges.
 */
const WAVES = Array.from({ length: 9 }, (_, i) => ({
  color: i % 3, // 0: text colour, 1: logo blue, 2: deep blue
  freq: 0.045 + i * 0.012,
  speed: 0.6 + (i % 4) * 0.35,
  phase: i * 1.3,
  amp: 0.18 + ((i * 37) % 10) / 40,
  alpha: 0.3 + (i % 3) * 0.15,
}));

interface WaveLoaderProps {
  label?: string;
  /** Height in px; the waves are drawn about 2.75 times as wide. */
  size?: number;
  className?: string;
}

/** Full-area loading state: layered sine waves rippling over one another. */
export function WaveLoader({ label = "Loading…", size = 72, className }: WaveLoaderProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      // The text colour follows light and dark mode, so read it each frame.
      const colors = [getComputedStyle(canvas).color, BLUE, DEEP_BLUE];
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.75;
      ctx.lineCap = "round";
      for (const wave of WAVES) {
        ctx.beginPath();
        ctx.strokeStyle = colors[wave.color];
        ctx.globalAlpha = wave.alpha;
        const a = h * wave.amp;
        for (let x = 0; x <= w; x += 1.5) {
          const taper = Math.sin((Math.PI * x) / w);
          const y =
            h / 2 +
            a * taper * Math.sin(x * wave.freq + t * wave.speed + wave.phase) +
            a * 0.35 * taper * Math.sin(x * wave.freq * 2.7 - t * wave.speed * 1.3);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      t += 0.035;
      draw();
      raf = requestAnimationFrame(tick);
    };

    // With reduced motion on, draw the waves once and hold them still.
    const start = () => {
      cancelAnimationFrame(raf);
      resize();
      if (motion.matches) draw();
      else tick();
    };

    start();
    const observer = new ResizeObserver(start);
    observer.observe(canvas);
    motion.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      motion.removeEventListener("change", start);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex flex-col items-center justify-center gap-4 py-20", className)}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="text-text-primary"
        style={{ width: Math.round(size * 2.75), height: size }}
      />
      <p className="text-body-regular text-text-secondary">{label}</p>
    </div>
  );
}
