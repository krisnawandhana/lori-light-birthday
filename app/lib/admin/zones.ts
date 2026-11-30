/*
  Admins type times the way Lori announces them: a date, a time, and an
  Indonesian zone. The server turns that into UTC with a fixed offset
  (Indonesia has no daylight saving), so the result never depends on the
  clock or timezone of whichever laptop the form was filled in on.
*/
export const ZONES = {
  WIB: { tz: "Asia/Jakarta", offset: "+07:00" },
  WITA: { tz: "Asia/Makassar", offset: "+08:00" },
  WIT: { tz: "Asia/Jayapura", offset: "+09:00" },
} as const;

export type Zone = keyof typeof ZONES;
export const DEFAULT_ZONE: Zone = "WIB";

export const isZone = (z: unknown): z is Zone => typeof z === "string" && z in ZONES;

/* "2026-11-30" + "19:15" + WIB -> "2026-11-30T12:15:00.000Z", or null if either part is malformed. */
export function toIso(date: string, time: string, zone: Zone) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) return null;
  const d = new Date(`${date}T${time}:00${ZONES[zone].offset}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/* The reverse, to prefill an edit form. */
export function fromIso(iso: string, zone: Zone = DEFAULT_ZONE) {
  const at = new Date(iso);
  const date = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONES[zone].tz, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(at);
  const time = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONES[zone].tz, hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(at);
  return { date, time };
}

/* "Mon 30 Nov 2026, 19:15 WIB" */
export function formatInZone(iso: string, zone: Zone = DEFAULT_ZONE) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONES[zone].tz, weekday: "short", day: "numeric", month: "short", year: "numeric",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).format(new Date(iso));
  return `${parts} ${zone}`;
}

const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/*
  How far off a time is, for the admin lists: "in 7 hours", "tomorrow",
  "2 days ago". Counted in calendar days in the given zone past a day.
*/
export function relativeTo(iso: string, now: number, zone: Zone = DEFAULT_ZONE) {
  const t = new Date(iso).getTime();
  const minutes = Math.round((t - now) / 60_000);
  if (Math.abs(minutes) < 60) return rtf.format(minutes, "minute");
  if (Math.abs(minutes) < 20 * 60) return rtf.format(Math.round(minutes / 60), "hour");
  const day = (ms: number) => Date.parse(fromIso(new Date(ms).toISOString(), zone).date);
  return rtf.format(Math.round((day(t) - day(now)) / 86_400_000), "day");
}
