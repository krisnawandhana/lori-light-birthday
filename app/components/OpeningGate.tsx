"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import logo from "@/public/logo/logo.png";
import { markEntered } from "../lib/gate";
import { playMusic } from "../lib/music";

/*
  The opening screen (see lib/gate.ts for when it shows). Two ways in, so
  music is a choice rather than the price of entry: someone checking the
  schedule at work or late at night can dive in quietly. Either way the
  Music button in the header can change it later.

  It behaves as a modal dialog: the page behind is made inert (unreachable by
  Tab and screen readers) while it is up, focus starts on the first choice,
  Escape means "quietly", and on the way out focus moves to the hero's
  heading so keyboard users land at the top of the page, not nowhere.

  The scene is the sea's surface at dusk: sky above, the logo bobbing on the
  waterline, the choices below it in the water. Diving in sinks the whole
  scene upward, so the visitor goes under the surface and arrives in the
  site's water, which is where the hero already lives. Under reduced motion
  the transitions collapse to nothing and the screen simply goes.
*/
const LEAVE_MS = 1300;

/* Fixed, not random: the same bubbles on server and client, no hydration mismatch. */
const BUBBLES = [
  { x: "12%", s: "7px", d: "9s", t: "0s" },
  { x: "23%", s: "4px", d: "7s", t: "2.6s" },
  { x: "38%", s: "9px", d: "11s", t: "1.2s" },
  { x: "61%", s: "5px", d: "8s", t: "4s" },
  { x: "74%", s: "8px", d: "10s", t: "0.6s" },
  { x: "86%", s: "4px", d: "7.5s", t: "3.3s" },
  { x: "93%", s: "6px", d: "9.5s", t: "5.2s" },
];

export default function OpeningGate() {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLButtonElement>(null);
  const restore = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    const gate = root.current;
    if (html.dataset.gate !== "show" || !gate) return;

    const behind = [...document.body.children].filter(
      (el) => el !== gate && !el.contains(gate) && el.tagName !== "SCRIPT",
    );
    behind.forEach((el) => el.setAttribute("inert", ""));
    restore.current = () => behind.forEach((el) => el.removeAttribute("inert"));
    first.current?.focus();

    return () => restore.current();
  }, []);

  function enter(withMusic: boolean) {
    /* Inside the click handler, so the browser counts it as the visitor asking for sound. */
    if (withMusic) playMusic();
    markEntered();

    const html = document.documentElement;
    html.dataset.gate = "leaving";
    restore.current();

    const heading = document.querySelector<HTMLElement>("#top h1");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => {
      delete html.dataset.gate;
    }, reduce ? 0 : LEAVE_MS);
  }

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gate-title"
      aria-describedby="gate-note"
      onKeyDown={(e) => {
        if (e.key === "Escape") enter(false);
      }}
      className="opening-gate fixed inset-0 z-[90] overflow-hidden"
    >
      {/* Everything inside the scene sinks together when the visitor dives in. */}
      <div className="gate-scene absolute inset-0">
        <div aria-hidden="true" className="gate-sky">
          <div className="gate-glow" />
        </div>

        <div className="gate-float">
          <Image
            src={logo}
            alt="Lori Light"
            loading="eager"
            sizes="(min-width: 640px) 26rem, 78vw"
            className="h-auto w-full"
          />
        </div>

        {/* Drawn over the logo's lower edge, so the logo sits in the water rather than on it. */}
        <div aria-hidden="true" className="gate-sea">
          <svg className="gate-wave" viewBox="0 0 1200 20" preserveAspectRatio="none">
            <path d="M0 11 Q75 3 150 11 T300 11 T450 11 T600 11 T750 11 T900 11 T1050 11 T1200 11 V20 H0Z" />
            <path className="gate-crest" d="M0 11 Q75 3 150 11 T300 11 T450 11 T600 11 T750 11 T900 11 T1050 11 T1200 11" />
          </svg>
          <div className="gate-path" />
          {BUBBLES.map((b, i) => (
            <span
              key={i}
              className="gate-bubble"
              style={{ "--x": b.x, "--s": b.s, "--d": b.d, "--t": b.t } as React.CSSProperties}
            />
          ))}
        </div>

        <div className="gate-inner absolute inset-x-0 flex flex-col items-center px-6 text-center">
          <h2 id="gate-title" className="font-display text-3xl italic text-lilac sm:text-4xl">
            Halo, Everynyan
          </h2>

          <div className="mt-7 flex w-full max-w-xs flex-col gap-3 sm:mt-8 sm:max-w-none sm:flex-row sm:justify-center">
            <button
              ref={first}
              type="button"
              onClick={() => enter(true)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-pill bg-seafoam px-7 text-sm font-medium text-abyss-deep shadow-[0_0_26px_-6px_rgba(211,235,162,0.7)] transition-[box-shadow,background-color] hover:shadow-[0_0_34px_-4px_rgba(211,235,162,0.95)] active:bg-pearl"
            >
              <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5 fill-current">
                <path d="M6 2.2 14 0.6v9.9a2.4 2.4 0 1 1-1.4-2.2V3.6L7.4 4.7v7.4a2.4 2.4 0 1 1-1.4-2.2z" />
              </svg>
              Dive in with music
            </button>
            <button
              type="button"
              onClick={() => enter(false)}
              className="inline-flex min-h-12 items-center justify-center rounded-md border border-lilac/40 px-7 text-sm text-pearl transition-colors hover:border-lilac active:bg-lilac/10"
            >
              Dive in quietly
            </button>
          </div>

          <p id="gate-note" className="mt-5 max-w-xs text-sm leading-relaxed text-text-secondary">
            Music can be switched on or off any time from the header.
          </p>
        </div>
      </div>
    </div>
  );
}
