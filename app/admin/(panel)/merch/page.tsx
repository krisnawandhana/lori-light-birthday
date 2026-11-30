import type { Metadata } from "next";
import Image from "next/image";
import { getSession } from "../../../lib/admin/dal";
import { MERCH_ORDER_URL } from "../../../lib/profile";
import { deleteMerch } from "../../actions";
import { AddPanel } from "../../_components/AddPanel";
import { EditableRow } from "../../_components/EditableRow";
import { MerchForm } from "../../_components/forms";
import { LoadError, PageHeader } from "../../_components/Section";

export const metadata: Metadata = { title: "Merch PO" };

type Row = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  image_path: string | null;
  published: boolean;
};

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export default async function MerchPage() {
  const session = await getSession();
  if (session?.status !== "admin") return null;
  const { supabase } = session;

  const { data, error } = await supabase
    .from("merch")
    .select("id, name, description, price, image_path, published")
    .order("sort_order")
    .order("created_at");

  const rows = (data ?? []) as Row[];
  const imageUrl = (path: string | null) => (path ? supabase.storage.from("merch").getPublicUrl(path).data.publicUrl : null);

  return (
    <>
      <PageHeader title="Merch PO">
        Pre-order items. Every order goes through one form, so items only need a name, price, description, and image.
        New items start as drafts; tick Published when one is ready for fans to see.
      </PageHeader>

      <p className="mt-4 text-sm text-text-secondary">
        Order form for all items:{" "}
        <a
          href={MERCH_ORDER_URL}
          target="_blank"
          rel="noreferrer"
          className="inline-flex min-h-11 items-center text-pearl underline decoration-lilac/50 underline-offset-4 hover:decoration-lilac"
        >
          PRE ORDER LORI&apos;S MERCH<span className="sr-only"> (Google Form, opens in a new tab)</span>
        </a>{" "}
        (set in <code className="text-pearl">app/lib/profile.ts</code>)
      </p>

      <div className="mt-8">
        <AddPanel label="Add an item" title="Add an item" startOpen={!error && rows.length === 0}>
          <MerchForm />
        </AddPanel>
      </div>

      {error ? (
        <LoadError message={error.message} />
      ) : (
        <section aria-labelledby="items" className="mt-12">
          <h2 id="items" className="font-display text-2xl text-pearl">
            Items <span className="font-sans text-base text-text-secondary">({rows.length})</span>
          </h2>
          {rows.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">No merch yet. Add the first item above.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {rows.map((r) => {
                const url = imageUrl(r.image_path);
                return (
                  <EditableRow
                    key={r.id}
                    id={r.id}
                    name={r.name}
                    what={`"${r.name}"`}
                    deleteAction={deleteMerch}
                    editor={
                      <MerchForm
                        initial={{
                          id: r.id,
                          name: r.name,
                          description: r.description ?? "",
                          price: String(r.price),
                          published: r.published,
                          imagePath: r.image_path ?? "",
                          imageUrl: url,
                        }}
                      />
                    }
                  >
                    <div className="relative aspect-square w-20 shrink-0 self-start overflow-hidden rounded-md bg-abyss-deep ring-1 ring-lilac/15 sm:w-24">
                      {url ? (
                        <Image src={url} alt="" fill sizes="6rem" className="object-cover" />
                      ) : (
                        <span className="flex h-full items-center justify-center px-2 text-center text-xs text-text-secondary">No image</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <span
                        className={`inline-block rounded-sm border px-2 py-0.5 text-xs ${
                          r.published ? "border-seafoam/60 text-seafoam" : "border-lilac/30 text-text-secondary"
                        }`}
                      >
                        {r.published ? "Published" : "Draft"}
                      </span>
                      <p className="mt-1.5 font-medium leading-snug text-pearl">{r.name}</p>
                      <p className="text-sm text-pearl [font-variant-numeric:tabular-nums]">{rupiah.format(r.price)}</p>
                      {r.description && <p className="mt-1 line-clamp-2 text-sm text-text-secondary">{r.description}</p>}
                      {!url && <p className="mt-1 text-sm text-blush">No image yet: add one before publishing.</p>}
                    </div>
                  </EditableRow>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </>
  );
}
