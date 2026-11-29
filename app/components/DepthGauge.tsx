"use client";

import { useEffect, useRef, useState } from "react";
import { onScrollFrame, scrollProgress } from "../lib/scroll";
import { SECTIONS } from "../lib/sections";

/*
  Design.md 16 wants the ocean to be part of the navigation, not only the
  backdrop. This is that: a sounding line down the right edge, with one stop per
  section placed at the depth where that section really starts, and a bubble
  that sinks along it as the visitor scrolls. Every stop is a real link
  (R-24, R-26); the current one is marked by a filled stop and aria-current, not
  by colour alone.

  Desktop only (xl and up). Narrower screens have no gutter to hold it without
  covering content, and they already have the header menu.

  No depth figures in metres: there is no real depth to report, and a number
  would read as a fact (R-17).
*/

const IDS = SECTIONS.map((s) => s.id);

export default function DepthGauge() {
  const lineRef = useRef<HTMLDivElement>(null);
  /* Where each section starts, as a fraction of the scrollable height. */
  const [stops, setStops] = useState<number[] | null>(null);
  const [active, setActive] = useState<string>(IDS[0]);

  /* The sinking bubble: a CSS variable, so scrolling never re-renders this. */
  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    return onScrollFrame(() => {
      el.style.setProperty("--progress", scrollProgress().toFixed(4));
    });
  }, []);

  /*
    Stop positions follow the real layout, and the layout moves when fonts
    load, the feed changes state, or the window resizes. ResizeObserver fires
    once on observe, which gives the first measurement too.
  */
  useEffect(() => {
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      /* An anchor jump lands scroll-padding-top above the section; the stop does too. */
      const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      setStops(
        IDS.map((id) => {
          const el = document.getElementById(id);
          if (!el) return 0;
          const top = el.getBoundingClientRect().top + window.scrollY - pad;
          return Math.min(1, Math.max(0, top / max));
        }),
      );
    };
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    return () => ro.disconnect();
  }, []);

  /* The current section is whichever one crosses the middle of the screen. */
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    for (const id of IDS) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  return (
    <nav
      aria-label="Depth"
      className="fixed right-5 top-1/2 z-40 hidden h-[56vh] -translate-y-1/2 xl:block"
    >
      <div
        ref={lineRef}
        /* Fades in once measured, so the stops never visibly jump into place. */
        className={`relative h-full w-11 transition-opacity duration-700 ${
          stops ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* The line, and the stretch of it already travelled. */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-lilac/20"
        />
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-1/2 w-px origin-top -translate-x-1/2 bg-linear-to-b from-mist/70 to-lilac/70"
          style={{ transform: "scaleY(var(--progress, 0))" }}
        />

        <ul>
          {SECTIONS.map((s, i) => {
            const current = active === s.id;
            return (
              <li
                key={s.id}
                className="absolute left-0 -translate-y-1/2"
                style={{ top: `${(stops?.[i] ?? i / (IDS.length - 1)) * 100}%` }}
              >
                <a
                  href={`#${s.id}`}
                  aria-current={current ? "location" : undefined}
                  className="group relative flex h-11 w-11 items-center justify-center rounded-full"
                >
                  <span
                    aria-hidden="true"
                    className={`block rounded-full border transition-all duration-300 group-hover:scale-125 group-active:scale-90 ${
                      current
                        ? "h-3 w-3 border-lilac bg-lilac"
                        : "h-2.5 w-2.5 border-lilac/70 bg-abyss"
                    }`}
                  />
                  {/*
                    Name shown on hover and keyboard focus, on a solid chip so it
                    stays legible over whatever it briefly covers. Kept in the
                    accessibility tree at all times as the link's name.
                  */}
                  <span className="pointer-events-none absolute right-full mr-1 whitespace-nowrap rounded-sm border border-lilac/20 bg-abyss px-2 py-1 text-sm text-pearl opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
                    {s.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>

        {/*
          The visitor: one bubble sinking down the line. Drawn like the bubbles
          in the water so it reads as part of the ocean, not as a scrollbar.
        */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            top: "calc(var(--progress, 0) * 100%)",
            background:
              "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.9), rgba(248,226,236,0.45) 44%, rgba(201,174,240,0.3) 62%, rgba(191,226,244,0.08) 76%)",
            boxShadow: "inset 0 0 3px rgba(255,255,255,0.5)",
          }}
        />
      </div>
    </nav>
  );
}
