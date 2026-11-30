"use client";

import { useSyncExternalStore } from "react";
import { MUSIC, getMusicState, pauseMusic, playMusic, subscribeMusic } from "../lib/music";
import { SoundBars } from "./Waveform";

/*
  The music switch in the header. Off, it shows a note; playing, it shows the
  sound bars from Lori's motif, moving. The bars obey the motion pause and
  reduced motion like every other animation; the music does not, because
  they are separate choices.

  The accessible name says what pressing it will do ("Play music" / "Pause
  music") and contains the visible word "Music" shown on wide screens, so
  voice control users can say what they see (WCAG 2.5.3).
*/
export default function MusicToggle() {
  const state = useSyncExternalStore(subscribeMusic, getMusicState, () => "off" as const);
  const on = state === "on";
  const label = state === "loading" ? "Loading music" : on ? "Pause music" : "Play music";

  return (
    <button
      type="button"
      onClick={() => (on ? pauseMusic() : playMusic())}
      disabled={state === "loading"}
      aria-label={label}
      title={`Background music: ${MUSIC.title}`}
      className={`inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-md border px-3 text-sm transition-colors hover:border-lilac/60 hover:text-pearl active:bg-lilac/10 disabled:cursor-wait ${
        on ? "border-lilac/50 text-pearl" : "border-lilac/25 text-text-secondary"
      }`}
    >
      {on ? (
        <SoundBars animated bars={4} className="h-3.5" />
      ) : (
        <svg viewBox="0 0 16 16" aria-hidden="true" className={`h-3.5 w-3.5 fill-current ${state === "loading" ? "animate-pulse" : ""}`}>
          <path d="M6 2.2 14 0.6v9.9a2.4 2.4 0 1 1-1.4-2.2V3.6L7.4 4.7v7.4a2.4 2.4 0 1 1-1.4-2.2z" />
        </svg>
      )}
      <span aria-hidden="true" className="hidden xl:inline">
        Music
      </span>
    </button>
  );
}
