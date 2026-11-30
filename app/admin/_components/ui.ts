/*
  Admin controls. Same palette as the site, plainer shapes: this is a tool,
  so every control looks like what it is.
  Input borders are lilac at 55%: 3.7:1 against the ground, over the 3:1 that
  form controls need (WCAG 1.4.11). At 45% they measured 2.8:1.
  Placeholders use the full secondary tone (10:1 here), never a faded one.
*/
export const input =
  "mt-1.5 block w-full rounded-md border border-lilac/55 bg-abyss-deep px-3 py-2.5 text-pearl placeholder:text-text-secondary aria-[invalid=true]:border-blush disabled:opacity-60";

export const primaryButton =
  "inline-flex min-h-11 items-center justify-center rounded-md bg-lilac px-5 text-sm font-medium text-abyss-deep transition-colors hover:bg-pearl active:bg-mist disabled:cursor-wait disabled:opacity-70";

export const quietButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-lilac/55 px-4 text-sm text-pearl transition-colors hover:border-lilac active:bg-lilac/10";

export const dangerButton =
  "inline-flex min-h-11 items-center justify-center rounded-md border border-blush/70 px-4 text-sm text-pearl transition-colors hover:bg-blush/15 active:bg-blush/25";

export const card = "rounded-lg border border-lilac/15 bg-ocean/30";
