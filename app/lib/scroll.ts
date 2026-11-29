/*
  Scroll-linked visuals (parallax, the water darkening, the depth gauge) write
  CSS variables straight to the DOM instead of React state, so a scroll never
  re-renders a component. This is the one throttled listener shape they share.
*/

/* How far down the page the visitor is, 0 at the surface and 1 at the floor. */
export function scrollProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (max <= 0) return 0;
  return Math.min(1, Math.max(0, window.scrollY / max));
}

/*
  Calls `onFrame` at most once per animation frame while the page scrolls or
  resizes, and once right away so a restored scroll position is picked up.
  Returns the cleanup.
*/
export function onScrollFrame(onFrame: () => void) {
  let frame = 0;
  const run = () => {
    frame = 0;
    onFrame();
  };
  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(run);
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  onFrame();
  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    if (frame) cancelAnimationFrame(frame);
  };
}
