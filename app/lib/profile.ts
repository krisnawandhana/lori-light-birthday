/*
  Every field Lori has not confirmed yet is null, and the UI renders null as a
  visible placeholder rather than inventing a value (R-38). Fill these in and
  the page picks them up with no layout change.
*/

import type { MonthDay } from "./birthday";

export type Pending<T> = T | null;

export const PROFILE = {
  name: "Lori Light",
  species: "Mermaid",
  tagline: "Mermaid VTuber, singer, karaoke gremlin",
  // Confirmed with the owner: music-led, known for karaoke.
  known: ["Karaoke", "Covers", "Original songs"] as const,
  // Confirmed by the owner, translated from Indonesian.
  nicknames: ["Lori", "Rori", "Yoyiii"] as Pending<string[]>,
  // Confirmed: 28 November. No year was given, so no age is shown.
  birthday: { month: 11, day: 28 } as Pending<MonthDay>,
  height: "160 cm" as Pending<string>,
  languages: ["Indonesian", "English", "Javanese"] as Pending<string[]>,
  // From the lore: born at Aquaria Beach, living in the Java Sea now.
  home: "Aquaria Beach, now the Java Sea" as Pending<string>,
  pet: "Jefri the Jellyfish" as Pending<string>,
  likes: ["Bakso", "Gaming", "Singing", "Playing music"] as Pending<string[]>,
  // Handles as given; no platform was named, so they are not linked.
  senpai: ["@marielariona", "@evaralyrissha"] as Pending<string[]>,
  dislikes: ["Insects", "Bad weather", "Being sick", "Horror"] as Pending<string[]>,
  intro: null as Pending<string>,
} as const;

/*
  Scheduled streams and premieres. Paste the YouTube link as shared (/live/,
  youtu.be, or watch?v= all work) and the scheduled start in UTC, as shown on
  the video page. Title and thumbnail are read from YouTube itself (see
  lib/youtube.ts), so they always match what the video is called there.

  The start time stays a hand-entered field: YouTube only gives it out through
  its Data API, which needs a key (Design.md 15). With a key, startsAt and real
  live status come from YouTube too.
*/
export type EventEntry = {
  link: string;
  kind: "Live" | "Premiere";
  startsAt: string;
};

export const EVENTS: EventEntry[] = [
  { link: "https://www.youtube.com/live/f_t5znD1Zn8", kind: "Live", startsAt: "2026-11-30T12:15:00Z" },
  { link: "https://youtu.be/zq4Pqgd20yI", kind: "Premiere", startsAt: "2026-11-30T13:45:00Z" },
  { link: "https://www.youtube.com/live/q7M6Fr1aKE8", kind: "Live", startsAt: "2026-12-01T12:15:00Z" },
  { link: "https://www.youtube.com/live/1AFP9KLW1Jw", kind: "Live", startsAt: "2026-12-02T12:15:00Z" },
];

/*
  Lori's lore, as the owner wrote it, translated for the English page. Split
  into chapters at the turns in the story; nothing added beyond the place
  names used as chapter titles. The original stays on the page as well.
*/
export const LORE = {
  chapters: [
    {
      title: "Aquaria Beach",
      text: "I am a (?) mermaid who once guarded a sacred shore called Aquaria Beach.",
    },
    {
      title: "Mistaken for a Lorelei",
      text: "But I was mistaken for a Lorelei so often that I decided to leave the place where I was born.",
    },
    {
      title: "The Java Sea",
      text: "I wandered out into the Java Sea and became a VTuber, to spread love and to start a new adventure among humans, with my pet, Jefri the Jellyfish, at my side.",
    },
    {
      title: "Under the Queen of the South",
      text: "These days I live under the shelter of the Queen of the South.",
    },
  ],
  powers: [
    { name: "My song", text: "It can lull people to sleep." },
    { name: "My glow", text: "My body shines in the dark." },
    { name: "My tail", text: "I can turn it into legs, for a while." },
  ],
  original: [
    "Aku adalah seorang (?) mermaid yang pada awalnya menjaga pantai sakral bernama Pantai Aquaria. Tapi, karena sering disalahpahami sebagai Lorelei, maka aku memutuskan untuk meninggalkan tempat kelahiranku, berkelana ke laut Jawa dan menjadi vtuber, dengan tujuan untuk menyebarkan cinta dan menjalani petualangan baru berbaur dengan manusia ditemani peliharaanku, Jefri si Ubur-ubur. Saat ini aku berada di bawah naungan Ratu Selatan.",
    "Sebagai mermaid, aku punya kekuatan yaitu nyanyianku yang bisa membuat orang tertidur, tubuhku yang bisa bersinar di kegelapan, dan bisa mengubah siripku menjadi kaki untuk sementara",
  ],
} as const;

/*
  Merch is pre-order only, and every order goes through one Google Form, so
  the link lives here once instead of on each item. This is the form's public
  address: the /forms/d/<id> link that was shared opens the editor first and
  only then redirects respondents here.
*/
export const MERCH_ORDER_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSf0QXKelCuBoaEA73PCd61DWpryPXfhseNivlfyAnJCW74xhg/viewform";

export type Social = {
  key: string;
  label: string;
  handle: Pending<string>;
  blurb: string;
  url: Pending<string>;
};

/*
  R-24 / R-26: a null url renders as a labelled "Coming soon" chip, not an
  anchor, so nothing here is a link that goes nowhere.
*/
/*
  The owner's list. Twitch is left out: it was not on it, and a "Coming soon"
  row for an account that may never exist is a promise nobody made.
*/
export const SOCIALS: Social[] = [
  { key: "youtube", label: "YouTube", handle: "@LoriLight77", blurb: "Karaoke archives, covers, VODs", url: "https://www.youtube.com/@LoriLight77" },
  { key: "instagram", label: "Instagram", handle: "@lorilight.vt", blurb: "Art, outfits, and stills", url: "https://www.instagram.com/lorilight.vt/" },
  { key: "tiktok", label: "TikTok", handle: "@lori.light1", blurb: "Song clips and short bits", url: "https://www.tiktok.com/@lori.light1" },
  { key: "x", label: "X", handle: "@LoriLight_Vt", blurb: "Stream notices and small talk", url: "https://x.com/LoriLight_Vt" },
  { key: "discord", label: "Discord", handle: "Join the server", blurb: "The reef, where the community lives", url: "https://discord.com/invite/3SgJjDMTrz" },
];

/*
  The YouTube channel the feed reads from. Null until Lori confirms the channel
  and an API key exists; while null the feed shows its empty state directly
  instead of pretending to load.
*/
export const VIDEO_SOURCE: Pending<string> = null;

/* Lori Light Ch., read off the video pages. This is what VIDEO_SOURCE becomes once an API key exists. */
export const YOUTUBE_CHANNEL_ID = "UC_Ff1r8VuI9mDi5suLafdhQ";

export type VideoFeedState = "loading" | "ready" | "empty" | "error";

export type Video = {
  id: string;
  title: string;
  url: string;
  thumbnail: Pending<string>;
  label?: string;
  premieresAt?: string;
};

/*
  Shown in the Content section until the feed is wired to the API: the cover
  Lori premieres on her debut night, so "Hear me sing" lands on a real song.
  Same as EVENTS: the link is enough, title and thumbnail come from YouTube.
*/
export const FEATURED: { link: string; premieresAt?: string }[] = [
  { link: "https://youtu.be/zq4Pqgd20yI", premieresAt: "2026-11-30T13:45:00Z" },
];
