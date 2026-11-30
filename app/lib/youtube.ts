import { EVENTS, FEATURED, type Video } from "./profile";
import { publicClient } from "./supabase/public";

/*
  Where the schedule and featured videos come from: the Supabase tables the
  admin panel edits (supabase/migrations). If the database cannot be reached,
  or the migration has not been run, the page falls back to the lists in
  profile.ts so it never renders empty because of an outage.

  Everything the page can learn about a video from its link alone, without an
  API key. Runs on the server only: at build time, then again at most once an
  hour (ISR), so visitors never wait on YouTube and the titles stay current if
  Lori renames a stream.

  - Thumbnail: a fixed address built from the video id; no request needed.
  - Title: YouTube's public oEmbed endpoint. For a published video it is the
    `title` field; for an upcoming stream or premiere oEmbed leaves that out
    and the title only survives in the embed iframe's title attribute, so both
    are read.
  - Start time and live status: not available without the Data API, so those
    stay in profile.ts by hand.
*/

const REFRESH = 3600;

export const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

/* hqdefault exists for every video; maxresdefault only when the uploader set an HD thumbnail. */
export const thumbnailUrl = (id: string, size: "hqdefault" | "maxresdefault" = "hqdefault") =>
  `https://i.ytimg.com/vi/${id}/${size}.jpg`;

/* Any shared form: youtu.be/ID, /live/ID, /shorts/ID, /embed/ID, watch?v=ID. The share-tracking ?si= is ignored. */
export function videoId(link: string): string | null {
  let url: URL;
  try {
    url = new URL(link);
  } catch {
    return null;
  }
  const id =
    url.hostname === "youtu.be"
      ? url.pathname.slice(1)
      : (url.searchParams.get("v") ?? url.pathname.match(/^\/(?:live|shorts|embed)\/([^/]+)/)?.[1]);
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

function requireId(link: string) {
  const id = videoId(link);
  /* Fail the build loudly rather than ship a row that links nowhere (R-24). */
  if (!id) throw new Error(`profile.ts: no YouTube video id in "${link}"`);
  return id;
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&quot;": '"', "&#39;": "'", "&lt;": "<", "&gt;": ">" };
const decode = (s: string) => s.replace(/&(?:amp|quot|#39|lt|gt);/g, (m) => ENTITIES[m]);

export async function fetchTitle(id: string): Promise<string | null> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(id))}`,
      { next: { revalidate: REFRESH } },
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; html?: string };
    if (data.title) return data.title;
    const attr = data.html?.match(/title="([^"]*)"/)?.[1];
    return attr ? decode(attr) : null;
  } catch {
    return null;
  }
}

async function hasHdThumbnail(id: string) {
  try {
    const res = await fetch(thumbnailUrl(id, "maxresdefault"), {
      method: "HEAD",
      next: { revalidate: REFRESH },
    });
    return res.ok;
  } catch {
    return false;
  }
}

/*
  Lori's titles follow one pattern: 【 NAME 】 tagline 【Lori Light】. The
  trailing channel tag is dropped, the bracketed name becomes the title, and
  the rest the subtitle. When the bracket is a category instead of a name
  (【 COVER 】 Dolia - Mermaid Song), the song is the title and the category
  the label. Anything else is shown as YouTube has it.
*/
const CATEGORIES = new Set(["COVER", "ORIGINAL", "ORIGINAL SONG", "MV", "MUSIC VIDEO", "SHORTS"]);

export function splitTitle(raw: string): { title: string; subtitle: string | null } {
  const s = raw.replace(/\s*【[^】]*Lori Light[^】]*】\s*$/i, "").trim();
  const m = s.match(/^【\s*([^】]+?)\s*】\s*(.*)$/);
  if (!m) return { title: s, subtitle: null };
  const [, tag, rest] = m;
  if (!rest) return { title: tag, subtitle: null };
  if (CATEGORIES.has(tag.toUpperCase())) {
    return { title: rest, subtitle: tag.charAt(0) + tag.slice(1).toLowerCase() };
  }
  return { title: tag, subtitle: rest };
}

export type ScheduledEvent = {
  id: string;
  url: string;
  kind: "Live" | "Premiere";
  title: string;
  subtitle: string | null;
  startsAt: string;
  thumbnail: string;
};

type EventRow = { video_id: string; kind: "Live" | "Premiere"; starts_at: string };
type FeaturedRow = { video_id: string; premieres_at: string | null };

async function eventRows(): Promise<EventRow[]> {
  const db = publicClient();
  if (db) {
    const { data, error } = await db.from("events").select("video_id, kind, starts_at").order("starts_at");
    if (!error && data) return data as EventRow[];
    console.warn(`[schedule] Supabase read failed, using profile.ts: ${error?.message}`);
  }
  return EVENTS.map((e) => ({ video_id: requireId(e.link), kind: e.kind, starts_at: e.startsAt }));
}

async function featuredRows(): Promise<FeaturedRow[]> {
  const db = publicClient();
  if (db) {
    const { data, error } = await db.from("featured_videos").select("video_id, premieres_at").order("sort_order").order("created_at");
    if (!error && data) return data as FeaturedRow[];
    console.warn(`[featured] Supabase read failed, using profile.ts: ${error?.message}`);
  }
  return FEATURED.map((f) => ({ video_id: requireId(f.link), premieres_at: f.premieresAt ?? null }));
}

/* Title from YouTube, or a plain name if YouTube cannot be reached; the link still goes to the right video. */
export async function describeVideo(id: string, fallback: string) {
  const raw = await fetchTitle(id);
  return raw ? splitTitle(raw) : { title: fallback, subtitle: null };
}

export async function loadEvents(): Promise<ScheduledEvent[]> {
  const rows = await eventRows();
  const events = await Promise.all(
    rows.map(async (r) => {
      const { title, subtitle } = await describeVideo(r.video_id, r.kind === "Live" ? "Live stream" : "Premiere");
      return {
        id: r.video_id,
        url: watchUrl(r.video_id),
        kind: r.kind,
        title,
        subtitle,
        startsAt: new Date(r.starts_at).toISOString(),
        thumbnail: thumbnailUrl(r.video_id),
      };
    }),
  );
  return events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function loadFeatured(): Promise<Video[]> {
  const rows = await featuredRows();
  return Promise.all(
    rows.map(async (r) => {
      const [{ title, subtitle }, hd] = await Promise.all([
        describeVideo(r.video_id, "Watch on YouTube"),
        hasHdThumbnail(r.video_id),
      ]);
      return {
        id: r.video_id,
        url: watchUrl(r.video_id),
        title,
        label: subtitle ?? undefined,
        thumbnail: thumbnailUrl(r.video_id, hd ? "maxresdefault" : "hqdefault"),
        premieresAt: r.premieres_at ? new Date(r.premieres_at).toISOString() : undefined,
      };
    }),
  );
}
