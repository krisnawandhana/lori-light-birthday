import { SoundBars } from "./Waveform";
import { PROFILE, SOCIALS } from "../lib/profile";

const CONFIRMED_SOCIALS = SOCIALS.filter((s) => s.url !== null);

/*
  Shared by the home page and /merch. The year is read when the page is
  built: reading the clock on both server and client would let a visitor in
  a timezone that has already rolled over disagree with the server and tear
  hydration. A rebuild after New Year updates it.
*/
export default function Footer() {
  const year = new Date().getFullYear();

  return (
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
                  <span className="sr-only"> (opens in a new tab)</span>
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
  );
}
