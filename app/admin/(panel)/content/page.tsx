import type { Metadata } from "next";
import Image from "next/image";
import { getSession, requestTime } from "../../../lib/admin/dal";
import { fromIso, formatInZone, relativeTo } from "../../../lib/admin/zones";
import { describeVideo, thumbnailUrl, watchUrl } from "../../../lib/youtube";
import { deleteFeatured } from "../../actions";
import { AddPanel } from "../../_components/AddPanel";
import { EditableRow } from "../../_components/EditableRow";
import { FeaturedForm } from "../../_components/forms";
import { LoadError, PageHeader } from "../../_components/Section";

export const metadata: Metadata = { title: "Content" };

type Row = { id: string; video_id: string; premieres_at: string | null; sort_order: number };

export default async function ContentPage() {
  const session = await getSession();
  if (session?.status !== "admin") return null;

  const { data, error } = await session.supabase
    .from("featured_videos")
    .select("id, video_id, premieres_at, sort_order")
    .order("sort_order")
    .order("created_at");

  const rows = await Promise.all(
    ((data ?? []) as Row[]).map(async (r) => ({ ...r, ...(await describeVideo(r.video_id, "Video")) })),
  );
  const now = requestTime();

  return (
    <>
      <PageHeader title="Content">
        Videos featured in &ldquo;Latest from the surface&rdquo;, where &ldquo;Hear me sing&rdquo; leads. One video gets
        the full width; two or more become a row of cards, in the order below.
      </PageHeader>

      <div className="mt-8">
        <AddPanel label="Feature a video" title="Feature a video" startOpen={!error && rows.length === 0}>
          <FeaturedForm />
        </AddPanel>
      </div>

      {error ? (
        <LoadError message={error.message} />
      ) : (
        <section aria-labelledby="featured" className="mt-10">
          <h2 id="featured" className="font-display text-2xl text-pearl">
            On the site <span className="font-sans text-base text-text-secondary">({rows.length})</span>
          </h2>
          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">
              No featured videos. The Content section shows its empty state with a link to the channel.
            </p>
          ) : (
            <ol className="mt-4 space-y-3">
              {rows.map((r) => {
                const when = r.premieres_at ? fromIso(r.premieres_at, "WIB") : { date: "", time: "" };
                const upcoming = r.premieres_at && new Date(r.premieres_at).getTime() > now;
                return (
                  <EditableRow
                    key={r.id}
                    id={r.id}
                    name={r.title}
                    what="this video"
                    deleteAction={deleteFeatured}
                    editor={
                      <FeaturedForm
                        initial={{ id: r.id, link: watchUrl(r.video_id), ...when, zone: "WIB", sortOrder: String(r.sort_order) }}
                      />
                    }
                  >
                    <div className="relative aspect-video w-28 shrink-0 self-start overflow-hidden rounded-md bg-abyss-deep ring-1 ring-lilac/15 sm:w-36">
                      <Image src={thumbnailUrl(r.video_id)} alt="" fill sizes="9rem" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-text-secondary">
                        {r.subtitle && <span className="rounded-sm border border-lilac/30 px-2 py-0.5">{r.subtitle}</span>}
                        <span>Order {r.sort_order}</span>
                      </p>
                      <p className="mt-1.5 font-medium leading-snug text-pearl">{r.title}</p>
                      <p className="mt-1 text-sm text-text-secondary [font-variant-numeric:tabular-nums]">
                        {r.premieres_at
                          ? `${upcoming ? "Premieres" : "Premiered"} ${formatInZone(r.premieres_at, "WIB")}${upcoming ? ` · ${relativeTo(r.premieres_at, now)}` : ""}`
                          : "Already out"}
                      </p>
                    </div>
                  </EditableRow>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </>
  );
}
