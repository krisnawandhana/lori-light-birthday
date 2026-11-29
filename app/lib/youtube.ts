import { EVENTS, FEATURED, type Video } from "./profile";

/*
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

async function fetchTitle(id: string): Promise<string | null> {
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

export async function loadEvents(): Promise<ScheduledEvent[]> {
  const events = await Promise.all(
    EVENTS.map(async (e) => {
      const id = requireId(e.link);
      const raw = await fetchTitle(id);
      /* If YouTube cannot be reached, the row still links to the right video under a plain name. */
      const { title, subtitle } = raw
        ? splitTitle(raw)
        : { title: e.kind === "Live" ? "Live stream" : "Premiere", subtitle: null };
      return { id, url: watchUrl(id), kind: e.kind, title, subtitle, startsAt: e.startsAt, thumbnail: thumbnailUrl(id) };
    }),
  );
  return events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function loadFeatured(): Promise<Video[]> {
  return Promise.all(
    FEATURED.map(async (f) => {
      const id = requireId(f.link);
      const [raw, hd] = await Promise.all([fetchTitle(id), hasHdThumbnail(id)]);
      const { title, subtitle } = raw ? splitTitle(raw) : { title: "Watch on YouTube", subtitle: null };
      return {
        id,
        url: watchUrl(id),
        title,
        label: subtitle ?? undefined,
        thumbnail: thumbnailUrl(id, hd ? "maxresdefault" : "hqdefault"),
        premieresAt: f.premieresAt,
      };
    }),
  );
}
