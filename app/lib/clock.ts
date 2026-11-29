import { useSyncExternalStore } from "react";

/*
  The visitor's clock, for anything that depends on "now" or on their
  timezone. The page is prerendered, so the server snapshot is null: the HTML
  shows times in UTC (labelled as such), and after hydration they switch to the
  visitor's own zone. The value only changes every 30 seconds, so components
  re-render twice a minute at most, and coming back to the tab refreshes it.
*/
const TICK = 30_000;

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, TICK);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(id);
    document.removeEventListener("visibilitychange", onChange);
  };
}

const snapshot = () => Math.floor(Date.now() / TICK) * TICK;

export function useClock() {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/* undefined lets Intl use the visitor's zone; before hydration it is UTC. */
const zone = (now: number | null) => (now === null ? "UTC" : undefined);

/* "Mon" */
export function formatWeekday(iso: string, now: number | null) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: zone(now) }).format(new Date(iso));
}

/* "30 Nov" */
export function formatDate(iso: string, now: number | null) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: zone(now) }).format(new Date(iso));
}

/* "19:15 GMT+7", or "12:15 UTC" before hydration */
export function formatTime(iso: string, now: number | null) {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZoneName: "short",
    timeZone: zone(now),
  }).format(new Date(iso));
}

/*
  Where an event stands. A stream's end is not known without the API, so
  "started" covers the six hours after its scheduled start and "aired" is
  anything older: long enough for a debut stream, short enough that a stream
  from days ago does not still read as happening.
*/
export type Phase = "upcoming" | "started" | "aired";
const STARTED_WINDOW = 6 * 60 * 60 * 1000;

export function phaseOf(iso: string, now: number) {
  const t = new Date(iso).getTime();
  if (now < t) return "upcoming";
  return now - t < STARTED_WINDOW ? "started" : "aired";
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/* "in 45 minutes", "in 17 hours", "tomorrow", "in 3 days" */
export function fromNow(iso: string, now: number) {
  const t = new Date(iso).getTime();
  const minutes = Math.round((t - now) / 60_000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  if (Math.abs(minutes) < 20 * 60) return rtf.format(Math.round(minutes / 60), "hour");
  /* Further out, count calendar days in the visitor's zone, so 01:00 tomorrow says "tomorrow". */
  const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  return rtf.format(Math.round((day(new Date(t)) - day(new Date(now))) / 86_400_000), "day");
}
