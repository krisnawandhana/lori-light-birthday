"use client";

import Image from "next/image";
import type { ScheduledEvent } from "../lib/youtube";
import { formatDate, formatTime, formatWeekday, fromNow, phaseOf, useClock } from "../lib/clock";

const EXTERNAL_HINT = <span className="sr-only"> (opens in a new tab)</span>;

/*
  Dated events, not a Mon-to-Sun grid: Lori schedules streams as events, and a
  week of empty days said nothing. Still a list, not cards (RHYTHM 3: this is
  the plain section); each row carries the video's own thumbnail so fans
  recognise the stream they saw announced. Dates and times follow the
  visitor's timezone once the page has loaded; before that they are UTC and
  say so.
*/
export default function Schedule({ events }: { events: ScheduledEvent[] }) {
  const now = useClock();
  const nothingAhead = now !== null && events.every((e) => phaseOf(e.startsAt, now) === "aired");

  return (
    <>
      <ul data-reveal="cascade" className="mt-12">
        {events.map((e, i) => {
          const phase = now === null ? null : phaseOf(e.startsAt, now);
          return (
            <li
              key={e.id}
              style={{ "--i": i } as React.CSSProperties}
              className="grid grid-cols-[3.75rem_1fr] gap-x-5 gap-y-3 border-b border-lilac/10 py-6 sm:grid-cols-[4.5rem_9.5rem_1fr_auto] sm:items-center"
            >
              <p className="row-span-3 font-display leading-none text-lilac sm:row-span-1">
                <span className="block text-3xl">{formatWeekday(e.startsAt, now)}</span>
                <span className="mt-1.5 block font-sans text-sm text-text-secondary">
                  {formatDate(e.startsAt, now)}
                </span>
              </p>

              {/*
                The thumbnail repeats the text link below, so it is skipped by
                keyboard and screen readers instead of being a second stop for
                the same place.
              */}
              <a
                href={e.url}
                target="_blank"
                rel="noreferrer"
                tabIndex={-1}
                aria-hidden="true"
                className="relative block aspect-video w-full max-w-64 overflow-hidden rounded-md bg-abyss-deep ring-1 ring-lilac/15 transition-[box-shadow] hover:ring-lilac/50"
              >
                <Image src={e.thumbnail} alt="" fill sizes="(min-width: 640px) 9.5rem, 16rem" className="object-cover" />
              </a>

              <div className="min-w-0">
                <span className="inline-block rounded-sm border border-lilac/30 px-2 py-0.5 text-xs text-text-secondary">
                  {e.kind}
                </span>
                <p className="mt-2 font-medium leading-snug text-pearl [overflow-wrap:anywhere]">{e.title}</p>
                {e.subtitle && <p className="mt-1 text-sm text-text-secondary">{e.subtitle}</p>}
              </div>

              <div className="col-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 sm:col-start-4 sm:flex-col sm:items-end sm:text-right">
                <p className="text-sm [font-variant-numeric:tabular-nums]">
                  <span className="text-pearl">{formatTime(e.startsAt, now)}</span>
                  {phase === "upcoming" && (
                    <span className="block text-text-secondary">{fromNow(e.startsAt, now!)}</span>
                  )}
                  {/* Started is the closest the page can get to "live" without the API; blush marks it. */}
                  {phase === "started" && <span className="block text-blush">Started</span>}
                  {phase === "aired" && <span className="block text-text-secondary">Aired</span>}
                </p>
                <a
                  href={e.url}
                  target="_blank"
                  rel="noreferrer"
                  /* 44px floor for tap targets (R-03). */
                  className="inline-flex min-h-11 items-center whitespace-nowrap text-sm text-pearl underline decoration-lilac/50 underline-offset-4 transition-colors hover:decoration-lilac active:text-lilac"
                >
                  {phase === "upcoming" || phase === null ? "Open on YouTube" : "Watch on YouTube"}
                  <span className="sr-only">: {e.title}</span>
                  {EXTERNAL_HINT}
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 text-center text-sm text-text-secondary">
        {nothingAhead
          ? "Nothing new on the schedule yet. New streams are announced on YouTube and X."
          : now === null
            ? "Times shown in UTC."
            : "Times shown in your timezone."}
      </p>
    </>
  );
}
