/*
  Background music: "The Siren Song", from public/bgm.

  It never starts on its own. Browsers block sound that plays before a click,
  and WCAG 1.4.2 asks that audio a visitor did not start can be stopped,
  because it talks over screen readers. So the visitor turns it on, and
  until they do, not a byte of the 3 MB file is downloaded.

  One player for the whole tab, kept outside React: the header remounts on
  each page, but this module does not, so the music carries on from the home
  page to /merch and back (those links navigate client-side).
*/

export const MUSIC = {
  src: "/bgm/alban_gogh-the-siren-song-164644.mp3",
  title: "The Siren Song",
};

export type MusicState = "off" | "loading" | "on";

/* Quiet enough to talk over: it is atmosphere, not the main event. */
const VOLUME = 0.35;

let audio: HTMLAudioElement | null = null;
let state: MusicState = "off";
let fadeTimer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function set(next: MusicState) {
  state = next;
  listeners.forEach((l) => l());
}

export const getMusicState = () => state;

export function subscribeMusic(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

/*
  Volume ramps instead of jumping, so starting and stopping never jolts.
  iOS ignores `volume` (the hardware buttons own it), where this simply
  starts and stops at full level.
*/
function fadeTo(target: number, ms: number, done?: () => void) {
  if (!audio) return;
  clearInterval(fadeTimer);
  const el = audio;
  const steps = Math.max(1, Math.round(ms / 30));
  const delta = (target - el.volume) / steps;
  let n = 0;
  fadeTimer = setInterval(() => {
    n += 1;
    el.volume = Math.min(1, Math.max(0, n >= steps ? target : el.volume + delta));
    if (n >= steps) {
      clearInterval(fadeTimer);
      done?.();
    }
  }, 30);
}

function player() {
  if (audio) return audio;
  audio = new Audio(MUSIC.src);
  audio.loop = true;
  audio.preload = "auto";
  audio.volume = 0;
  /* Keep the button honest when something else stops it: headphones unplugged, the OS media controls. */
  audio.addEventListener("pause", () => {
    if (state === "on") set("off");
  });
  audio.addEventListener("play", () => {
    if (state === "off") set("on");
  });
  return audio;
}

export async function playMusic() {
  const el = player();
  set("loading");
  el.volume = 0;
  try {
    await el.play();
    set("on");
    fadeTo(VOLUME, 900);
  } catch {
    /* Blocked or failed to load: show it as off, so the next press simply tries again. */
    set("off");
  }
}

export function pauseMusic() {
  if (!audio) return;
  const el = audio;
  set("off");
  fadeTo(0, 400, () => el.pause());
}
