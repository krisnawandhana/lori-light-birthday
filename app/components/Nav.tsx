"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import logo from "@/public/logo/logo.png";
import { usePathname } from "next/navigation";
import MusicToggle from "./MusicToggle";
import { NAV_SECTIONS } from "../lib/sections";

/*
  R-24: every item resolves to something that exists. Section links are plain
  hashes on the home page and point back to it ("/#about") from anywhere
  else, so they never land on a missing anchor. Merch is its own page and is
  only offered while something is published.
*/
/*
  Links that change page go through next/link, so the move is client-side and
  the background music keeps playing; same-page hashes stay plain anchors.
*/
function NavLink(props: React.ComponentProps<"a"> & { href: string }) {
  return props.href.startsWith("/") ? <Link {...props} /> : <a {...props} />;
}

export default function Nav({ merch = false }: { merch?: boolean }) {
  const path = usePathname();
  const home = path === "/";
  const LINKS: { href: string; label: string; current?: boolean }[] = NAV_SECTIONS.map((s) => ({
    href: home ? `#${s.id}` : `/#${s.id}`,
    label: s.label,
  }));
  if (merch) LINKS.splice(LINKS.length - 1, 0, { href: "/merch", label: "Merch", current: path === "/merch" });

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // R-32: Escape closes the panel and returns focus to the control that opened it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    /* Widening past md hides the panel's trigger, so the panel goes with it. */
    const wide = window.matchMedia("(min-width: 48rem)");
    const onWide = () => {
      if (wide.matches) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${
        scrolled || open
          ? "border-b border-lilac/12 bg-abyss/72 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-5 py-4 sm:px-8"
      >
        {/*
          The logo is the team's way into the admin panel, as the owner asked.
          Its accessible name says so ("Lori Light, team login") so nobody is
          surprised by where it goes, and the login page links back to the
          site for fans who expected the home page. No prefetch: fans should
          not be fetching the admin route in the background.
        */}
        <Link
          href="/admin"
          prefetch={false}
          aria-label="Lori Light, team login"
          title="Team login"
          className="mr-auto flex min-h-11 items-center rounded-sm transition-opacity hover:opacity-90 active:opacity-75"
        >
          {/* The PNG has about 7% transparent margin on every side; the scale trims it so the wordmark fills the height. */}
          <span className="relative block aspect-[663/376] h-11 overflow-hidden sm:h-12 lg:h-14">
            <Image
              src={logo}
              alt=""
              fill
              loading="eager"
              sizes="112px"
              className="scale-[1.16] object-contain"
            />
          </span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <NavLink
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                className="group relative inline-flex min-h-11 items-center rounded-sm px-3 text-sm text-text-secondary transition-colors hover:text-pearl focus-visible:text-pearl active:text-lilac aria-[current=page]:text-pearl"
              >
                {l.label}
                {/* Motif again: the underline sweeps in like a crest, not a bar. */}
                <span className="pointer-events-none absolute inset-x-3 bottom-2 h-px origin-left scale-x-0 bg-linear-to-r from-lilac to-mist transition-transform duration-300 group-hover:scale-x-100" />
              </NavLink>
            </li>
          ))}
        </ul>

        <MusicToggle />

        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          className="flex h-11 w-11 items-center justify-center rounded-md border border-lilac/25 text-pearl transition-colors hover:border-lilac/60 active:bg-lilac/10 md:hidden"
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span aria-hidden="true" className="relative block h-3.5 w-5">
            <span
              className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                open ? "top-1.5 rotate-45" : "top-0"
              }`}
            />
            <span
              className={`absolute left-0 top-1.5 block h-px w-full bg-current transition-opacity duration-200 ${
                open ? "opacity-0" : "opacity-100"
              }`}
            />
            <span
              className={`absolute left-0 block h-px w-full bg-current transition-all duration-300 ${
                open ? "top-1.5 -rotate-45" : "top-3"
              }`}
            />
          </span>
        </button>
      </nav>

      {/*
        No blur of its own: it sits inside the header, which already carries
        the page's one glass surface (R-10).
      */}
      <div
        id="mobile-nav"
        hidden={!open}
        className="border-t border-lilac/12 md:hidden"
      >
        <ul className="mx-auto max-w-6xl px-5 py-2 sm:px-8">
          {LINKS.map((l) => (
            <li key={l.href}>
              <NavLink
                href={l.href}
                aria-current={l.current ? "page" : undefined}
                onClick={() => setOpen(false)}
                /* 44px minimum tap target, R-03. */
                className="block rounded-md px-2 py-3.5 text-base text-text-secondary transition-colors hover:text-pearl active:text-lilac"
              >
                {l.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
