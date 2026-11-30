"use client";

import { useSyncExternalStore } from "react";
import { isMotionPaused, setMotionPaused, subscribeMotion } from "../lib/motion";

/*
  Hidden when the OS already asks for reduced motion: the CSS has stopped
  everything, so a "Pause" button there would be a control with nothing to do.
*/
export default function MotionToggle() {
  const paused = useSyncExternalStore(subscribeMotion, isMotionPaused, () => false);
  const label = paused ? "Play motion" : "Pause motion";

  return (
    <button
      type="button"
      onClick={() => setMotionPaused(!paused)}
      /*
        The name says what pressing it does, and the visible word sits inside
        it (WCAG 2.5.3). No aria-pressed on top: a changing label plus a
        pressed state announced "Play motion, pressed", which says the same
        thing twice in two contradicting ways.
      */
      aria-label={label}
      className="inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-lilac/25 px-3 text-sm text-text-secondary transition-colors hover:border-lilac/60 hover:text-pearl active:bg-lilac/10 motion-reduce:hidden"
    >
      <svg viewBox="0 0 12 12" aria-hidden="true" className="h-3 w-3 fill-current">
        {paused ? (
          <path d="M3 1.5v9l7-4.5z" />
        ) : (
          <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />
        )}
      </svg>
      <span aria-hidden="true" className="hidden lg:inline">
        {paused ? "Play" : "Pause"}
      </span>
    </button>
  );
}
