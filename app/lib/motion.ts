/*
  The page carries ambient motion that runs indefinitely (bubbles, the caustic
  wash, the figure floating, the karaoke bars). WCAG 2.2.2 requires a pause control
  for anything moving longer than five seconds, so the choice lives on <html> as
  data-motion="paused", where CSS can freeze every animation at once and the
  parallax loop can read it without React state.
*/

export const MOTION_KEY = "lori-motion";

export function isMotionPaused() {
  return document.documentElement.dataset.motion === "paused";
}

export function setMotionPaused(paused: boolean) {
  const root = document.documentElement;
  if (paused) root.dataset.motion = "paused";
  else delete root.dataset.motion;
  try {
    localStorage.setItem(MOTION_KEY, paused ? "paused" : "on");
  } catch {
    /* Storage can be blocked (private mode); the choice still holds for this visit. */
  }
}

export function subscribeMotion(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion"],
  });
  return () => observer.disconnect();
}

/*
  Runs before first paint so a visitor who paused last time never sees the
  water move for a frame before hydration catches up.
*/
export const RESTORE_MOTION_SCRIPT = `try{if(localStorage.getItem("${MOTION_KEY}")==="paused")document.documentElement.dataset.motion="paused"}catch(e){}`;
