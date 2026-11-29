import Nav from "./components/Nav";
import Ocean from "./components/Ocean";
import CharacterArt from "./components/CharacterArt";
import VideoFeed from "./components/VideoFeed";
import DepthGauge from "./components/DepthGauge";
import RevealObserver from "./components/RevealObserver";
import Schedule from "./components/Schedule";
import NextUp from "./components/NextUp";
import { BirthdayCountdown, BirthdayNote } from "./components/Birthday";
import { WaveDivider, SoundBars } from "./components/Waveform";
import { LORE, PROFILE, SOCIALS } from "./lib/profile";
import { formatMonthDay } from "./lib/birthday";
import { loadEvents, loadFeatured } from "./lib/youtube";

/*
  A value that has not been supplied yet, shown as such (R-38). Marked by
  brackets and italics, not by fading: an opacity drop took it to 3.9:1 over the
  lightest water, under AA (R-25).
*/
function Blank({ children = "[Not set]" }: { children?: string }) {
  return <span className="italic text-text-secondary">{children}</span>;
}

/*
  Section label in the same voice as the hero's "my ocean": italic display serif
  in lilac. Replaces the tiny uppercase wide-tracked label, which is the
  generic template tell (R-06) and read as a system tag rather than as Lori.
*/
function SectionTitle({
  label,
  title,
  align = "left",
}: {
  label: string;
  title: string;
  align?: "left" | "center";
}) {
  return (
    <div className={align === "center" ? "text-center" : ""}>
      <p className="mb-2 font-display text-xl italic text-lilac">{label}</p>
      <h2 className="font-display text-4xl font-light leading-[1.08] text-pearl sm:text-5xl">
        {title}
      </h2>
    </div>
  );
}

/* ["Karaoke", "Covers", "Original songs"] -> "karaoke, covers, and original songs" */
function listSentence(items: readonly string[]) {
  const words = items.map((w) => w.toLowerCase());
  if (words.length < 3) return words.join(" and ");
  return `${words.slice(0, -1).join(", ")}, and ${words.at(-1)}`;
}

/* Pearl sheen, the same as the bubbles and the gauge's sinking pearl. */
const PEARL: React.CSSProperties = {
  background:
    "radial-gradient(circle at 32% 28%, rgba(255,255,255,0.95), rgba(248,226,236,0.6) 44%, rgba(201,174,240,0.45) 66%, rgba(191,226,244,0.25) 85%)",
  boxShadow: "inset 0 0 3px rgba(255,255,255,0.5)",
};

const EXTERNAL_HINT = <span className="sr-only"> (opens in a new tab)</span>;

const CONFIRMED_SOCIALS = SOCIALS.filter((s) => s.url !== null);

export default async function Home() {
  /* Titles and thumbnails from YouTube, fetched on the server and refreshed hourly (lib/youtube.ts). */
  const [events, featured] = await Promise.all([loadEvents(), loadFeatured()]);

  /*
    The page is statically rendered, so this is the build year. A rebuild after
    New Year updates it; reading the clock on the client instead would risk a
    hydration mismatch for visitors in a timezone that has already rolled over.
  */
  const year = new Date().getFullYear();

  return (
    <>
      <Ocean />
      <Nav />
      <DepthGauge />
      <RevealObserver />

      <main id="main" className="relative z-10 flex-1">
        {/*
          Section 1, hero: who Lori is, after the owner's first design. Her art
          fills the stage in front of a disc of light, her name runs huge and
          faint behind everything, and her own words sit in the open water the
          art leaves: greeting and name top-left, her line and the actions down
          the left edge, what she does bottom-right.

          From lg the text is placed inside the art's own 4:3 box, in
          percentages of it, and sized in container units (cqw), so it keeps to
          the same empty regions at every width (see CharacterArt for the map).
          Below lg it stacks under the art.
        */}
        <section
          id="top"
          className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden px-5 pb-12 pt-24 sm:px-8 lg:pb-10"
        >
          {/*
            Her name as the backdrop, from the owner's design. Faint on
            purpose: it is scenery, and the readable name is the h1. On phones
            it sits behind the art at the top, not behind the h1, where two
            names on top of each other read as a smudge.
          */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-28 -z-10 select-none lg:top-1/2 lg:-translate-y-1/2 text-center font-display text-[29vw] font-semibold uppercase leading-[0.8] text-transparent [-webkit-text-stroke:1px_rgba(201,174,240,0.2)]"
          >
            <span className="block">Lori</span>
            <span className="block">Light</span>
          </div>

          <div className="@container relative mx-auto w-full max-w-xl lg:aspect-4/3 lg:w-[min(100%,66rem,calc((100svh-8.5rem)*4/3))] lg:max-w-none">
            <div className="relative aspect-4/3 w-full lg:absolute lg:inset-0">
              <CharacterArt />
            </div>

            {/* Open water top-left: x 0-42%, above and left of the jellyfish. */}
            <div className="mt-4 lg:absolute lg:left-0 lg:top-[3%] lg:mt-0 lg:w-[42%]">
              {/* Her own greeting, from the owner's design. */}
              <p className="font-display text-3xl italic text-lilac lg:text-[3.1cqw]">
                Halo, Everynyan
              </p>
              <h1 className="mt-1 font-display text-6xl font-light leading-[0.95] text-pearl sm:text-7xl lg:text-[9cqw]">
                {PROFILE.name}
              </h1>
            </div>

            {/* The left edge is clear down to the fin: x 0-21%, from y 34%. */}
            <div className="mt-5 lg:absolute lg:left-0 lg:top-[34%] lg:mt-0 lg:w-[21%]">
              <p className="max-w-sm font-display text-2xl italic leading-snug text-text-secondary lg:text-[clamp(1.05rem,2cqw,1.4rem)]">
                Let the light be your guide, Lo Lo Lori Light~
              </p>
              {PROFILE.birthday && <BirthdayNote date={PROFILE.birthday} />}

              <div className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col">
                {/*
                  Primary CTA is the only pill on the page (R-11), and one of the
                  two glowing elements (R-13). It is specific about the action
                  rather than "Get Started" (R-15).
                */}
                <a
                  href="#content"
                  className="inline-flex min-h-12 items-center justify-center rounded-pill bg-seafoam px-7 text-sm font-medium text-abyss-deep shadow-[0_0_26px_-6px_rgba(211,235,162,0.7)] transition-[box-shadow,background-color] hover:shadow-[0_0_34px_-4px_rgba(211,235,162,0.95)] active:bg-pearl"
                >
                  Hear me sing
                </a>
                <a
                  href="#about"
                  className="inline-flex min-h-12 items-center justify-center rounded-md border border-lilac/30 px-7 text-sm text-pearl transition-colors hover:border-lilac/70 active:bg-lilac/10"
                >
                  More about me
                </a>
              </div>
            </div>

            {/* Open water bottom-right: x 75-100%, below the sleeve. */}
            <div className="mt-10 lg:absolute lg:-bottom-[4.5%] lg:right-0 lg:mt-0 lg:w-[25%]">
              <p className="flex items-center gap-3 font-display text-xl italic text-lilac">
                <SoundBars animated className="h-3 w-12" />
                {PROFILE.species} VTuber
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">
                {/* One line on the stage, where the next stream needs the room below. */}
                <span className="lg:hidden">Known for {listSentence(PROFILE.known)}.</span>
                <span className="hidden lg:inline">{PROFILE.known.join(", ")}</span>
              </p>

              {/*
                What is on next. A card on phones, where it stands alone; plain
                text on the stage, where a box would crowd the art.
              */}
              <div className="mt-5 rounded-lg border border-lilac/12 bg-ocean/28 p-5 lg:mt-3 lg:border-0 lg:bg-transparent lg:p-0">
                <NextUp events={events} />
              </div>
            </div>
          </div>
        </section>

        <WaveDivider />

        {/*
          Section 2, about. Deliberately different: a single narrow column,
          text-led, with the profile as a definition list rather than cards.
          Nothing here is a grid, which breaks the rhythm on purpose.
        */}
        <section
          id="about"
          className="mx-auto w-full max-w-2xl px-5 py-24 sm:px-8 sm:py-32"
        >
          <div data-reveal="focus">
            <SectionTitle label="About" title="A voice from the deep" />

            {/* Her story in her own words is the Lore section now, so no placeholder stands in for an intro. */}
            {PROFILE.intro && (
              <p className="mt-7 text-base leading-[1.85] text-text-secondary">{PROFILE.intro}</p>
            )}

            <dl className="mt-12 divide-y divide-lilac/10 border-y border-lilac/10">
              {(
                [
                  ["Name", PROFILE.name],
                  ["Nicknames", PROFILE.nicknames?.join(", ") ?? null],
                  ["Species", PROFILE.species],
                  [
                    "Birthday",
                    PROFILE.birthday && (
                      <>
                        {formatMonthDay(PROFILE.birthday)}
                        <BirthdayCountdown date={PROFILE.birthday} />
                      </>
                    ),
                  ],
                  ["Height", PROFILE.height],
                  ["Languages", PROFILE.languages?.join(", ") ?? null],
                  ["Home", PROFILE.home],
                  ["Pet", PROFILE.pet],
                  ["Likes", PROFILE.likes?.join(", ") ?? null],
                  ["My senpai", PROFILE.senpai?.join(", ") ?? null],
                  ["Dislikes", PROFILE.dislikes?.join(", ") ?? null],
                ] as const
              ).map(([label, value]) => (
                <div
                  key={label}
                  className="flex flex-wrap items-baseline gap-x-6 gap-y-1 py-4"
                >
                  <dt className="w-24 shrink-0 text-sm text-lilac">{label}</dt>
                  <dd className="text-pearl">{value ?? <Blank />}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/*
          Lore. Design.md 9 asks for chapters and for the story to feel like
          discovering her world. Her lore is a journey, so the chapters hang on
          one strand of pearls, after the strands wound around her tail in the
          art; each chapter surfaces on its own as you reach it. Her powers
          close the section, and the original Indonesian is one click away.
        */}
        <section
          id="lore"
          className="mx-auto w-full max-w-3xl px-5 py-24 sm:px-8 sm:py-32"
        >
          <SectionTitle label="Lore" title="Where I come from" />

          <ol className="relative mt-14">
            <span
              aria-hidden="true"
              className="absolute bottom-10 left-[11px] top-4 w-px bg-linear-to-b from-lilac/55 via-lilac/25 to-lilac/5"
            />
            {LORE.chapters.map((c, i) => (
              <li
                key={c.title}
                data-reveal="rise"
                className="relative pb-14 pl-12 last:pb-0 sm:pl-16"
              >
                <span aria-hidden="true" className="absolute left-0 top-1 h-6 w-6 rounded-full" style={PEARL} />
                <div data-rise>
                  <p className="font-display text-lg italic text-lilac">
                    Chapter {String(i + 1).padStart(2, "0")}
                  </p>
                  <h3 className="mt-1 font-display text-3xl font-light leading-tight text-pearl sm:text-4xl">
                    {c.title}
                  </h3>
                  <p className="mt-3 max-w-xl text-base leading-[1.85] text-text-secondary">
                    {c.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-20">
            <h3 className="font-display text-2xl italic text-lilac">
              As a mermaid, I have powers
            </h3>
            {/* Three plain columns with rules between, not boxed cells: Find me already owns the boxed grid. */}
            <dl
              data-reveal="cascade"
              className="mt-6 grid border-t border-lilac/15 sm:grid-cols-3 sm:divide-x sm:divide-lilac/15"
            >
              {LORE.powers.map((p, i) => (
                <div
                  key={p.name}
                  style={{ "--i": i } as React.CSSProperties}
                  className="border-b border-lilac/10 py-6 sm:border-b-0 sm:px-6 sm:first:pl-0 sm:last:pr-0"
                >
                  <dt className="font-display text-2xl text-pearl">{p.name}</dt>
                  <dd className="mt-2 text-sm leading-relaxed text-text-secondary">{p.text}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* The owner wrote it in Indonesian; the translation above should never be the only version. */}
          <details className="group mt-12">
            <summary className="inline-flex min-h-11 list-none items-center gap-2 text-sm text-pearl underline decoration-lilac/50 underline-offset-4 transition-colors hover:decoration-lilac [&::-webkit-details-marker]:hidden">
              Read the original, in Indonesian
              <span aria-hidden="true" className="no-underline transition-transform group-open:rotate-90">
                ›
              </span>
            </summary>
            <div lang="id" className="mt-4 space-y-4 border-l border-lilac/20 pl-5 text-base leading-[1.85] text-text-secondary">
              {LORE.original.map((para) => (
                <p key={para.slice(0, 24)}>{para}</p>
              ))}
            </div>
          </details>
        </section>

        {/*
          Section 3, content. Full-bleed darker band so the section reads as a
          deeper stratum, with the feed grid inside. Different ground, different
          composition.
        */}
        <section
          id="content"
          data-reveal="window"
          className="relative py-24 sm:py-32"
        >
          {/*
            The band's ground is its own layer so the window reveal can clip it
            together with the content while the section itself stays
            unclipped: a clipped section has zero visible area, and the
            observer would never see it arrive.
          */}
          <div
            aria-hidden="true"
            className="absolute inset-0 border-y border-lilac/10 bg-abyss-deep/55"
          />
          <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionTitle label="Content" title="Latest from the surface" />
              <p className="max-w-xs text-sm leading-relaxed text-text-secondary">
                Everything stays on its original platform. This is only the
                window.
              </p>
            </div>

            <div className="mt-12">
              <VideoFeed featured={featured} />
            </div>
          </div>
        </section>

        {/*
          Section 4, schedule. Dated events in a plain list, not cards and not
          a grid (see Schedule for why it is no longer a Mon-to-Sun week).
        */}
        <section
          id="schedule"
          className="mx-auto w-full max-w-3xl px-5 py-24 sm:px-8 sm:py-32"
        >
          <SectionTitle label="Schedule" title="Coming up" align="center" />
          <Schedule events={events} />
        </section>

        <WaveDivider flip />

        {/*
          Section 5, links. Two columns of rows, no icons: R-04 says an icon
          must earn its place, and a generic platform glyph set would be exactly
          the library look the rule warns about. The name does the work.
        */}
        <section
          id="find-me"
          className="relative bg-abyss-deep/55 py-24 sm:py-32"
        >
          <div className="mx-auto max-w-5xl px-5 sm:px-8">
            <SectionTitle label="Elsewhere" title="Find me" align="center" />
            <p className="mx-auto mt-4 max-w-sm text-center text-sm leading-relaxed text-text-secondary">
              Clips, stills, stream notices, and the Discord where the reef
              gathers.
            </p>

            <ul data-reveal="rise" className="mt-12 grid gap-px overflow-hidden rounded-lg border border-lilac/12 bg-lilac/10 sm:grid-cols-2">
              {SOCIALS.map((s, i) => {
                /* The rise targets this inner wrapper, so the link's own hover transition is untouched. */
                const rise = { "data-rise": "", style: { "--i": i } as React.CSSProperties };
                const name = (
                  <span className="font-display text-2xl text-pearl">
                    {s.label}
                  </span>
                );
                const handle = s.handle && (
                  <span className="text-sm text-lilac">{s.handle}</span>
                );
                const blurb = (
                  <span className="mt-1 block text-sm text-text-secondary">
                    {s.blurb}
                  </span>
                );

                return (
                  <li
                    key={s.key}
                    /*
                      With an odd count the last cell would leave an empty
                      hole in the two-column grid. It takes the full row
                      instead; in the owner's list that is Discord, the
                      community, which earns the wider slot.
                    */
                    className={`bg-abyss ${
                      SOCIALS.length % 2 && i === SOCIALS.length - 1 ? "sm:col-span-2" : ""
                    }`}
                  >
                    {s.url ? (
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block min-h-24 p-6 transition-colors hover:bg-ocean/40 active:bg-ocean/60"
                      >
                        <span {...rise} className="block">
                          <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                            {name}
                            {handle}
                          </span>
                          {blurb}
                        </span>
                        {EXTERNAL_HINT}
                      </a>
                    ) : (
                      /*
                        R-26: not a link, because there is nowhere to go yet.
                        The chip sits in the flow beside the name instead of
                        absolutely positioned, so a long name wraps rather than
                        sliding under it.
                      */
                      <div className="min-h-24 p-6">
                        <div {...rise}>
                          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                            {name}
                            <span className="rounded-sm border border-dashed border-lilac/30 px-2 py-1 text-xs text-text-secondary">
                              Coming soon
                            </span>
                          </div>
                          {blurb}
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-lilac/10 px-5 py-14 text-center sm:px-8">
        <p data-reveal="focus" className="font-display text-3xl font-light italic text-pearl">
          Thank you for swimming by
        </p>
        <SoundBars className="mx-auto mt-5 h-4 w-28" />
        {/*
          Design.md 13 puts the platforms in the footer. Only confirmed accounts
          appear; while none are, the row is absent rather than full of
          placeholders already shown in "Find me" (R-24).
        */}
        {CONFIRMED_SOCIALS.length > 0 && (
          <nav aria-label="Lori elsewhere" className="mt-6">
            <ul className="flex flex-wrap justify-center gap-x-2 gap-y-1">
              {CONFIRMED_SOCIALS.map((s) => (
                <li key={s.key}>
                  <a
                    href={s.url ?? undefined}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center rounded-sm px-2 text-sm text-text-secondary transition-colors hover:text-pearl active:text-lilac"
                  >
                    {s.label}
                    {EXTERNAL_HINT}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <p className="mt-6 text-sm text-text-secondary">
          © {year} {PROFILE.name}
        </p>
      </footer>
    </>
  );
}
