import type { Metadata } from "next";
import Image from "next/image";
import { getSession, requestTime } from "../../../lib/admin/dal";
import { fromIso, formatInZone, relativeTo } from "../../../lib/admin/zones";
import { describeVideo, thumbnailUrl, watchUrl } from "../../../lib/youtube";
import { deleteEvent } from "../../actions";
import { AddPanel } from "../../_components/AddPanel";
import { EditableRow } from "../../_components/EditableRow";
import { EventForm } from "../../_components/forms";
import { LoadError, PageHeader } from "../../_components/Section";

export const metadata: Metadata = { title: "Schedule" };

type Row = { id: string; video_id: string; kind: "Live" | "Premiere"; starts_at: string };

/* Same six-hour window the public page uses before a stream counts as aired. */
const STARTED_WINDOW = 6 * 3600_000;

export default async function SchedulePage() {
  /* Layout and page render in parallel, so the page checks for itself. */
  const session = await getSession();
  if (session?.status !== "admin") return null;

  const { data, error } = await session.supabase
    .from("events")
    .select("id, video_id, kind, starts_at")
    .order("starts_at");

  const rows = await Promise.all(
    ((data ?? []) as Row[]).map(async (r) => ({
      ...r,
      ...(await describeVideo(r.video_id, r.kind === "Live" ? "Live stream" : "Premiere")),
    })),
  );
  const now = requestTime();
  const phase = (iso: string) => {
    const t = new Date(iso).getTime();
    return now < t ? "upcoming" : now - t < STARTED_WINDOW ? "started" : "aired";
  };
  const upcoming = rows.filter((r) => phase(r.starts_at) !== "aired");
  const past = rows.filter((r) => phase(r.starts_at) === "aired").reverse();

  const list = (items: typeof rows) => (
    <ul className="mt-4 space-y-3">
      {items.map((r) => {
        const { date, time } = fromIso(r.starts_at, "WIB");
        const state = phase(r.starts_at);
        return (
          <EditableRow
            key={r.id}
            id={r.id}
            name={r.title}
            what="this event"
            deleteAction={deleteEvent}
            editor={<EventForm initial={{ id: r.id, link: watchUrl(r.video_id), kind: r.kind, date, time, zone: "WIB" }} />}
          >
            <a
              href={watchUrl(r.video_id)}
              target="_blank"
              rel="noreferrer"
              tabIndex={-1}
              aria-hidden="true"
              className="relative block aspect-video w-28 shrink-0 self-start overflow-hidden rounded-md bg-abyss-deep ring-1 ring-lilac/15 sm:w-36"
            >
              <Image src={thumbnailUrl(r.video_id)} alt="" fill sizes="9rem" className="object-cover" />
            </a>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="rounded-sm border border-lilac/30 px-2 py-0.5 text-text-secondary">{r.kind}</span>
                <span className={state === "started" ? "text-blush" : "text-text-secondary"}>
                  {state === "started" ? "Started" : state === "aired" ? "Aired" : relativeTo(r.starts_at, now)}
                </span>
              </p>
              <p className="mt-1.5 font-medium leading-snug text-pearl [overflow-wrap:anywhere]">{r.title}</p>
              {r.subtitle && <p className="text-sm text-text-secondary">{r.subtitle}</p>}
              <p className="mt-1 text-sm text-pearl [font-variant-numeric:tabular-nums]">
                {formatInZone(r.starts_at, "WIB")}
                {" · "}
                <a
                  href={watchUrl(r.video_id)}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-lilac/50 underline-offset-4 hover:decoration-lilac"
                >
                  YouTube<span className="sr-only">: {r.title} (opens in a new tab)</span>
                </a>
              </p>
            </div>
          </EditableRow>
        );
      })}
    </ul>
  );

  return (
    <>
      <PageHeader title="Schedule">
        Streams and premieres in &ldquo;Coming up&rdquo; and in the hero&apos;s next-stream line. Paste the YouTube link and
        the start time; the title and thumbnail come from YouTube. Changes show on the site straight away.
      </PageHeader>

      <div className="mt-8">
        <AddPanel label="Add a stream or premiere" title="Add a stream or premiere" startOpen={!error && rows.length === 0}>
          <EventForm />
        </AddPanel>
      </div>

      {error ? (
        <LoadError message={error.message} />
      ) : (
        <>
          <section aria-labelledby="upcoming" className="mt-10">
            <h2 id="upcoming" className="font-display text-2xl text-pearl">
              Upcoming <span className="font-sans text-base text-text-secondary">({upcoming.length})</span>
            </h2>
            {upcoming.length ? (
              list(upcoming)
            ) : (
              <p className="mt-4 text-sm text-text-secondary">
                Nothing scheduled. The site says &ldquo;Nothing scheduled right now&rdquo; until you add something.
              </p>
            )}
          </section>
          {past.length > 0 && (
            <details className="group mt-10">
              <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-display text-2xl text-pearl [&::-webkit-details-marker]:hidden">
                <span aria-hidden="true" className="font-sans text-base text-lilac transition-transform group-open:rotate-90">
                  ›
                </span>
                Past <span className="font-sans text-base text-text-secondary">({past.length})</span>
              </summary>
              {list(past)}
            </details>
          )}
        </>
      )}
    </>
  );
}
