"use client";

import { useEffect } from "react";
import { isMotionPaused } from "../lib/motion";
import { onScrollFrame } from "../lib/scroll";

/*
  Hero parallax. Writes how far the hero has scrolled to `--hero-shift` on
  the hero section; each layer turns that into its own speed in CSS:

    backdrop name   +0.40  farthest, lags most
    disc of light   +0.18  behind her
    Lori            -0.08  rises a touch faster, toward the visitor
    words            0     the page itself

  Different speeds are what read as depth; one speed would only be a moving
  background. A CSS variable, not React state, so scrolling never re-renders
  the hero. Clamped to the hero's height: past it the hero is off screen and
  there is nothing left to move.

  Like the water's parallax, it holds still under the OS reduced-motion
  setting and while the visitor has paused motion (WCAG 2.3.3).
*/
export default function HeroParallax() {
  useEffect(() => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    return onScrollFrame(() => {
      if (reduce.matches || isMotionPaused()) return;
      const shift = Math.min(Math.max(window.scrollY, 0), hero.offsetHeight);
      hero.style.setProperty("--hero-shift", String(Math.round(shift)));
    });
  }, []);

  return null;
}
