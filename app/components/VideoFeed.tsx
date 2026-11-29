"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { SOCIALS, VIDEO_SOURCE, type Video, type VideoFeedState } from "../lib/profile";
import { formatDate, formatTime, formatWeekday, fromNow, useClock } from "../lib/clock";

const YOUTUBE = SOCIALS.find((s) => s.key === "youtube")?.url ?? null;

/*
  R-27: the three states are built, not promised. With no channel configured
  the feed opens on "empty" directly: a skeleton that spins for a second and
  then gives up would be a loading state for a request that never happens.
*/

async function fetchVideos(channel: string): Promise<Video[]> {
  // TODO: call the YouTube Data API v3 for `channel` once a key is available.
  void channel;
  return [];
}

/*
  Design.md 14: on phones the cards scroll sideways in one snapping row, bleeding
  to the screen edge so the next card peeks in as the cue to swipe; from sm up
  they settle into the multi-column grid.

  Scroller and cards are both positioned on purpose: the card's sr-only "opens
  in a new tab" text is absolutely positioned, and without a positioned
  ancestor inside the scroller it escaped the overflow clip and widened the
  whole page on phones.
*/
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative -mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:snap-none sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
      {children}
    </div>
  );
}

const CARD = "relative w-[78%] shrink-0 snap-start sm:w-auto";

function LoadingState() {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">Loading the latest videos</span>
      <Shell>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            aria-hidden="true"
            className={`${CARD} rounded-lg border border-lilac/10 bg-ocean/25 p-4`}
          >
            <div
              className="mb-4 aspect-video w-full animate-pulse rounded-md bg-lilac/10"
              style={{ animationDelay: `${i * 140}ms` }}
            />
            <div className="h-3 w-3/4 animate-pulse rounded-sm bg-lilac/10" />
          </div>
        ))}
      </Shell>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="rounded-lg border border-dashed border-lilac/25 bg-ocean/20 px-6 py-14 text-center">
      <p className="font-display text-2xl text-pearl">Nothing surfaced yet</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        Once the channel is connected, the newest karaoke sets and covers appear
        here on their own.
      </p>
      {/* The feed is not wired up yet, but the channel is real: send people there instead of a dead end. */}
      {YOUTUBE && (
        <a
          href={YOUTUBE}
          target="_blank"
          rel="noreferrer"
          className="mt-6 inline-flex min-h-11 items-center rounded-md border border-lilac/30 px-4 text-sm text-pearl transition-colors hover:border-lilac/70 active:bg-lilac/10"
        >
          Watch on YouTube
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      )}
    </div>
  );
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-lg border border-blush/35 bg-blush/8 px-6 py-12 text-center"
    >
      <p className="font-display text-2xl text-pearl">The signal broke up</p>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
        The video feed could not be reached. This happens; the platform is
        usually back shortly.
      </p>
      <button
        type="button"
        onClick={onRetry}
        /* 44px floor for tap targets (R-03). */
        className="mt-5 inline-flex min-h-11 items-center rounded-md border border-blush/50 px-4 text-sm text-pearl transition-colors hover:bg-blush/15 active:bg-blush/25"
      >
        Try again
      </button>
    </div>
  );
}

/*
  One video gets the whole width instead of a lonely card in a three-column
  grid. Today that is the cover Lori premieres on her debut night.
*/
function Feature({ video }: { video: Video }) {
  const now = useClock();
  const upcoming = video.premieresAt && (now === null || now < new Date(video.premieresAt).getTime());

  return (
    <a
      href={video.url}
      target="_blank"
      rel="noreferrer"
      className="group grid items-center gap-6 rounded-lg border border-lilac/12 bg-ocean/30 p-4 transition-colors hover:border-lilac/40 active:bg-ocean/50 sm:p-6 lg:grid-cols-[1.5fr_1fr] lg:gap-10"
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-md bg-abyss-deep">
        {video.thumbnail && (
          <Image
            src={video.thumbnail}
            alt=""
            fill
            sizes="(min-width: 1024px) 40rem, 100vw"
            className="object-cover"
          />
        )}
      </div>
      <div>
        {video.label && (
          <p className="font-display text-xl italic text-lilac">{video.label}</p>
        )}
        <p className="mt-1 font-display text-3xl leading-tight text-pearl sm:text-4xl">
          {video.title}
        </p>
        {video.premieresAt && (
          <p className="mt-3 text-sm text-text-secondary [font-variant-numeric:tabular-nums]">
            {upcoming ? "Premieres" : "Premiered"} {formatWeekday(video.premieresAt, now)}{" "}
            {formatDate(video.premieresAt, now)}
            {upcoming && <>, {formatTime(video.premieresAt, now)}</>}
            {upcoming && now !== null && <> · {fromNow(video.premieresAt, now)}</>}
          </p>
        )}
        {/* Looks like a button, but the whole card is the one link. */}
        <span className="mt-6 inline-flex min-h-11 items-center rounded-md border border-lilac/30 px-4 text-sm text-pearl transition-colors group-hover:border-lilac/70">
          {upcoming ? "Set a reminder on YouTube" : "Listen on YouTube"}
        </span>
        <span className="sr-only"> (opens in a new tab)</span>
      </div>
    </a>
  );
}

function VideoGrid({ videos }: { videos: Video[] }) {
  if (videos.length === 1) return <Feature video={videos[0]} />;
  return (
    <Shell>
      {videos.map((v) => (
        <a
          key={v.id}
          href={v.url}
          target="_blank"
          rel="noreferrer"
          className={`${CARD} group rounded-lg border border-lilac/12 bg-ocean/30 p-4 transition-colors hover:border-lilac/40 active:bg-ocean/50`}
        >
          <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-md bg-abyss-deep">
            {v.thumbnail && (
              <Image
                src={v.thumbnail}
                alt=""
                fill
                sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
                className="object-cover"
              />
            )}
          </div>
          <p className="text-sm leading-snug text-pearl">{v.title}</p>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </Shell>
  );
}

/* `featured` stands in for the feed until VIDEO_SOURCE is set; the page loads it on the server. */
export default function VideoFeed({ featured }: { featured: Video[] }) {
  /* Without a channel to fetch, the hand-picked videos stand in for the feed. */
  const fallback: VideoFeedState = featured.length ? "ready" : "empty";
  const [state, setState] = useState<VideoFeedState>(
    VIDEO_SOURCE ? "loading" : fallback,
  );
  const [videos, setVideos] = useState<Video[]>(VIDEO_SOURCE ? [] : featured);
  /* Bumped to re-run the fetch effect on retry, so the request lives in the
     effect rather than in a handler that sets state on its way in. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!VIDEO_SOURCE) return;
    let live = true;
    fetchVideos(VIDEO_SOURCE)
      .then((v) => {
        if (!live) return;
        setVideos(v);
        setState(v.length ? "ready" : "empty");
      })
      .catch(() => {
        if (live) setState("error");
      });
    return () => {
      live = false;
    };
  }, [attempt]);

  const retry = () => {
    if (!VIDEO_SOURCE) {
      setVideos(featured);
      setState(fallback);
      return;
    }
    setState("loading");
    setAttempt((n) => n + 1);
  };

  return (
    <div>
      {state === "loading" && <LoadingState />}
      {state === "empty" && <EmptyState />}
      {state === "error" && <ErrorState onRetry={retry} />}
      {state === "ready" && <VideoGrid videos={videos} />}
    </div>
  );
}
