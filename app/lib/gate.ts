/*
  The opening screen on the home page: a welcome, and the click that lets the
  music start (browsers only allow sound after the visitor does something).

  When it shows:
  - only on "/" with no #section in the address: a link someone shared to
    /merch or /#schedule goes straight to what it points at;
  - once per browser session: after the visitor dives in, reloads and moves
    between pages never bring it back; a new visit in a new tab does.

  The decision is made by a tiny script in <head>, before the first paint,
  so the page never flashes into view and then gets covered. Without
  JavaScript the script never runs, the screen never shows, and the site is
  simply there.
*/

export const GATE_KEY = "lori-entered";

export const GATE_SCRIPT = `try{if(location.pathname==="/"&&!location.hash&&!sessionStorage.getItem("${GATE_KEY}"))document.documentElement.dataset.gate="show"}catch(e){}`;

export function markEntered() {
  try {
    sessionStorage.setItem(GATE_KEY, "1");
  } catch {
    /* Storage blocked: the screen closes for now and may show again next load. */
  }
}
