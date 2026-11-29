"use client";

import { useEffect, useRef } from "react";
import { isMotionPaused } from "../lib/motion";
import { onScrollFrame, scrollProgress } from "../lib/scroll";

/*
  The ocean environment. Design.md section 16 asks for the water to be part of
  the experience rather than decoration, so these layers are fixed behind the
  whole document and shift with scroll: the page reads as one continuous descent
  instead of a stack of sections that happen to be blue.
*/

type Bubble = {
  left: number;
  size: number;
  delay: number;
  duration: number;
  sway: number;
  peak: number;
};

/*
  Deterministic rather than random, so the same field renders on the server and
  the client and a re-render never reshuffles the water.

  Results are rounded to two decimals on purpose: Math.sin's last bits differ
  between Node and the browser's V8, and an unrounded value lands in a style
  attribute as e.g. -10.177976938939537px on one side and ...9157816px on the
  other, which tears hydration.
*/
function scatter(i: number, salt: number) {
  const x = Math.sin((i + 1) * salt) * 43758.5453;
  return x - Math.floor(x);
}

const r2 = (n: number) => Math.round(n * 100) / 100;

function buildBubbles(count: number): Bubble[] {
  return Array.from({ length: count }, (_, i) => ({
    left: r2(scatter(i, 12.9898) * 100),
    size: r2(3 + scatter(i, 78.233) * 11),
    delay: r2(scatter(i, 39.425) * 22),
    duration: r2(16 + scatter(i, 27.611) * 16),
    sway: r2(-30 + scatter(i, 54.187) * 60),
    peak: r2(0.16 + scatter(i, 93.772) * 0.34),
  }));
}

const BUBBLES = buildBubbles(26);

/*
  Parallax factors are small and differ per layer, so the light rays fall
  behind faster than the bubbles. That difference is what sells depth; equal
  speeds would just be a moving background.
*/
const RAY_FACTOR = 0.35;
const CAUSTIC_FACTOR = 0.14;

/*
  Scroll state is written to CSS variables on this element, never to React
  state. Keeping it in state re-rendered this component, all 26 bubbles
  included, on every animation frame of a scroll.

  --progress (0 at the surface, 1 at the floor) drives the descent: the water
  darkens and the surface light thins out. It is a colour change tied to
  position, not movement, so it runs even when motion is paused.
  --depth drives parallax, which is movement, so it holds still under the OS
  reduced-motion setting and the pause control.
*/
function useScrollVars() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    return onScrollFrame(() => {
      el.style.setProperty("--progress", scrollProgress().toFixed(4));
      if (reduce.matches || isMotionPaused()) return;
      el.style.setProperty("--depth", String(window.scrollY));
    });
  }, []);

  return ref;
}

export default function Ocean() {
  const ref = useScrollVars();

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/*
        Vertical gradient is the water column itself: surface light at the top
        falling to abyss. This is the one gradient with a stated job (R-01),
        it encodes depth, which the whole page is organised around.
      */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, #1a3a63 0%, #14284f 28%, #0d1838 58%, #070a1f 100%)",
        }}
      />

      {/*
        Light rays from the surface, per Design.md section 2. They thin out as
        the visitor descends: light from above is the first thing the deep
        takes away.
      */}
      <div
        className="absolute inset-x-0 top-0 h-[85vh] mix-blend-screen will-change-transform"
        style={{
          opacity: "calc(0.55 * (1 - var(--progress, 0) * 0.85))",
          transform: `translateY(calc(var(--depth, 0) * ${-RAY_FACTOR}px))`,
          background:
            "repeating-linear-gradient(101deg, transparent 0 68px, rgba(191,226,244,0.05) 68px 104px, transparent 104px 190px)",
          maskImage:
            "linear-gradient(180deg, rgba(0,0,0,0.9) 0%, transparent 92%)",
        }}
      />

      {/* Slow caustic wash, keeps the water from ever being perfectly still. */}
      <div
        className="absolute inset-x-[-25%] top-0 h-[60vh] mix-blend-screen will-change-transform"
        style={{
          opacity: "calc(0.3 * (1 - var(--progress, 0) * 0.9))",
          transform: `translateY(calc(var(--depth, 0) * ${-CAUSTIC_FACTOR}px))`,
        }}
      >
        <div
          className="h-full w-[200%] animate-[drift_46s_linear_infinite]"
          style={{
            background:
              "radial-gradient(ellipse 50% 32% at 18% 10%, rgba(201,174,240,0.13), transparent 70%), radial-gradient(ellipse 42% 26% at 62% 4%, rgba(191,226,244,0.12), transparent 70%)",
          }}
        />
      </div>

      {/*
        The descent itself (Design.md 16). The fixed gradient alone looked the
        same at every scroll position, so the page never felt like it went
        down. This layer closes over the water as --progress rises, leaving the
        footer in near-abyss. It only ever darkens the ground under light text,
        so contrast can rise but never fall (R-25).
      */}
      <div
        className="absolute inset-0 bg-abyss-deep"
        style={{ opacity: "calc(var(--progress, 0) * 0.72)" }}
      />

      {/*
        Bubbles sit above the darkening on purpose: deep down they are the only
        light left, which reads as the abyss rather than as a dimmer switch.

        Design.md 14 asks for reduced decorative effects on mobile: phones get
        every other bubble, which keeps the water alive at half the paint cost.
      */}
      {BUBBLES.map((b, i) => (
        <span
          key={i}
          className={`absolute bottom-[-8vh] rounded-full animate-[rise_linear_infinite] ${
            i % 2 ? "hidden sm:block" : ""
          }`}
          style={
            {
              left: `${b.left}%`,
              width: `${b.size}px`,
              height: `${b.size}px`,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.duration}s`,
              "--sway": `${b.sway}px`,
              "--peak": b.peak,
              background:
                /* Pearl sheen, after the strands on her tail: white, then pink, lilac, and fin blue at the rim. */
                "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.85), rgba(248,226,236,0.3) 44%, rgba(201,174,240,0.16) 62%, rgba(191,226,244,0.05) 76%)",
              boxShadow: "inset 0 0 3px rgba(255,255,255,0.4)",
            } as React.CSSProperties
          }
        />
      ))}

      {/* Floor darkening, so content near the bottom keeps its contrast (R-25). */}
      <div className="absolute inset-x-0 bottom-0 h-[38vh] bg-linear-to-t from-abyss-deep to-transparent" />
    </div>
  );
}
