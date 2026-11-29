"use client";

import type { ScheduledEvent } from "../lib/youtube";
import { formatDate, formatTime, formatWeekday, fromNow, phaseOf, useClock } from "../lib/clock";

const LINK =
  "inline-flex min-h-11 items-center text-sm text-pearl underline underline-offset-4 transition-colors";

/*
  The hero's status line: the stream that has just started, or else the next
  one due. It never says "live", because only the YouTube API could know that
  (Design.md 15); "Started" at the scheduled time is as far as it goes.
*/
export default function NextUp({ events: byStart }: { events: ScheduledEvent[] }) {
  const now = useClock();
  const current =
    now === null
      ? byStart[0]
      : /* The most recent start wins: at 20:50 WIB the premiere, not the stream before it. */
        ([...byStart].reverse().find((e) => phaseOf(e.startsAt, now) === "started") ??
        byStart.find((e) => phaseOf(e.startsAt, now) === "upcoming"));

  if (!current) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="text-sm text-text-secondary">Nothing scheduled right now.</p>
        <a href="#schedule" className={`${LINK} decoration-lilac/50 hover:decoration-lilac active:text-lilac`}>
          See the schedule
        </a>
      </div>
    );
  }

  const started = now !== null && phaseOf(current.startsAt, now) === "started";
  const what = current.kind === "Live" ? "stream" : "premiere";

  return (
    <div>
      <p className={`text-sm ${started ? "text-blush" : "text-text-secondary"}`}>
        {started
          ? `Started at ${formatTime(current.startsAt, now)}`
          : `Next ${what}${now === null ? "" : `, ${fromNow(current.startsAt, now)}`}`}
      </p>
      <p className="mt-1 font-medium leading-snug text-pearl">{current.title}</p>
      {!started && (
        <p className="mt-0.5 text-sm text-text-secondary [font-variant-numeric:tabular-nums]">
          {formatWeekday(current.startsAt, now)} {formatDate(current.startsAt, now)} · {formatTime(current.startsAt, now)}
        </p>
      )}
      <div className="mt-1 flex flex-wrap gap-x-5">
        <a
          href={current.url}
          target="_blank"
          rel="noreferrer"
          className={`${LINK} ${started ? "decoration-blush/70 hover:decoration-blush" : "decoration-lilac/50 hover:decoration-lilac"} active:text-lilac`}
        >
          {started ? "Watch on YouTube" : "Open on YouTube"}
          <span className="sr-only">: {current.title} (opens in a new tab)</span>
        </a>
        <a href="#schedule" className={`${LINK} decoration-lilac/50 hover:decoration-lilac active:text-lilac`}>
          Full schedule
        </a>
      </div>
    </div>
  );
}
