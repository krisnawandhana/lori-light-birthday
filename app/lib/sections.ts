/*
  The page's sections in descent order. The header nav and the depth gauge both
  read from here, so a section added to the page shows up in both or neither
  (R-24: nothing in either points at a section that does not exist).
*/
export const SECTIONS = [
  { id: "top", label: "Surface" },
  { id: "about", label: "About" },
  { id: "lore", label: "Lore" },
  { id: "content", label: "Content" },
  { id: "schedule", label: "Schedule" },
  { id: "find-me", label: "Find me" },
] as const;

/* The header links skip the surface: the logo already goes there. */
export const NAV_SECTIONS = SECTIONS.filter((s) => s.id !== "top");
