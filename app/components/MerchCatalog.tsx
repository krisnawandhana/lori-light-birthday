"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import type { MerchItem } from "../lib/merch";
import { SORTS, sortMerch, type Sort } from "../lib/merchSort";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

/*
  The catalogue. Sorting happens in the browser: the list is small, it is
  instant, and the page itself stays static (rebuilt whenever an admin
  saves). A native select keeps it usable by keyboard and screen reader with
  no custom widget, and a polite live region says what the order is now,
  since a reshuffled grid is silent otherwise.
*/
export default function MerchCatalog({ items, orderUrl }: { items: MerchItem[] | null; orderUrl: string }) {
  const [sort, setSort] = useState<Sort>("newest");
  const list = useMemo(() => (items ? sortMerch(items, sort) : []), [items, sort]);

  if (items === null) {
    return (
      <div role="alert" className="mt-12 rounded-lg border border-blush/40 bg-blush/8 px-6 py-12 text-center">
        <p className="font-display text-2xl text-pearl">The catalogue could not be loaded</p>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
          This is on our side and usually clears in a moment. The order form still works in the meantime.
        </p>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mt-12 rounded-lg border border-dashed border-lilac/25 bg-ocean/20 px-6 py-14 text-center">
        <p className="font-display text-2xl text-pearl">Nothing open for pre-order right now</p>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-text-secondary">
          New merch is announced on YouTube and X first. Check back after the next announcement.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-12 flex flex-wrap items-end justify-between gap-4 border-b border-lilac/12 pb-4">
        <p className="text-sm text-text-secondary">
          {items.length} {items.length === 1 ? "item" : "items"}
        </p>
        <div className="flex items-center gap-3">
          <label htmlFor="merch-sort" className="text-sm text-pearl">
            Sort by
          </label>
          <select
            id="merch-sort"
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="min-h-11 rounded-md border border-lilac/55 bg-abyss-deep px-3 text-sm text-pearl"
          >
            {Object.entries(SORTS).map(([value, s]) => (
              <option key={value} value={value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p aria-live="polite" className="sr-only">
        Sorted by {SORTS[sort].spoken}
      </p>

      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((item) => (
          <li key={item.id}>
            <article className="flex h-full flex-col overflow-hidden rounded-lg border border-lilac/12 bg-ocean/30">
              <div className="relative aspect-square bg-abyss-deep">
                {item.imageUrl && (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h2 className="font-display text-2xl leading-tight text-pearl">{item.name}</h2>
                <p className="mt-1 text-lg text-pearl [font-variant-numeric:tabular-nums]">{rupiah.format(item.price)}</p>
                {item.description && (
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-text-secondary">{item.description}</p>
                )}
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="mt-12 flex flex-col items-center gap-3 text-center">
        <p className="text-sm text-text-secondary">Picked what you want? Every item is ordered through the same form.</p>
        <a
          href={orderUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center rounded-md border border-lilac/55 px-5 text-sm text-pearl transition-colors hover:border-lilac active:bg-lilac/10"
        >
          Open the pre-order form
          <span className="sr-only"> (Google Form, opens in a new tab)</span>
        </a>
      </div>
    </>
  );
}
