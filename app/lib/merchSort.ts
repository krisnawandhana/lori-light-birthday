/* Sorting for the /merch catalogue, kept apart from the component so it can be tested on its own. */
export const SORTS = {
  newest: { label: "Newest", spoken: "newest first" },
  "price-asc": { label: "Price: low to high", spoken: "price, low to high" },
  "price-desc": { label: "Price: high to low", spoken: "price, high to low" },
  name: { label: "Name: A to Z", spoken: "name, A to Z" },
} as const;
export type Sort = keyof typeof SORTS;

type Sortable = { name: string; price: number; createdAt: string };

const byName = new Intl.Collator("id", { sensitivity: "base", numeric: true });

/* Ties on price fall back to the name, so the order never jumps between renders. */
export function sortMerch<T extends Sortable>(items: T[], sort: Sort): T[] {
  const list = [...items];
  if (sort === "price-asc") return list.sort((a, b) => a.price - b.price || byName.compare(a.name, b.name));
  if (sort === "price-desc") return list.sort((a, b) => b.price - a.price || byName.compare(a.name, b.name));
  if (sort === "name") return list.sort((a, b) => byName.compare(a.name, b.name));
  return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
