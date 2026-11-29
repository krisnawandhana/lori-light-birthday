"use client";

import { useEffect } from "react";

/*
  Section entrances. Markup opts in with data-reveal="<style>" and this marks
  each element data-revealed the first time it scrolls into view; globals.css
  holds what each style looks like.

  Progressive by construction: nothing is hidden until this has run and set
  data-reveal="on" on <html>, so with JavaScript off or failed every section is
  simply visible. Anything already on screen at that moment is marked revealed
  first, so a reload halfway down the page does not blink its content out and
  back in.

  Reveals run once. Scrolling back up does not hide anything again.
*/
export default function RevealObserver() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).dataset.revealed = "";
          io.unobserve(e.target);
        }
      },
      /* Starts a little before the element is fully up, so text is never read while still hidden. */
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );

    for (const el of els) {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.dataset.revealed = "";
      else io.observe(el);
    }
    document.documentElement.dataset.reveal = "on";

    return () => io.disconnect();
  }, []);

  return null;
}
