import "server-only";
import { publicClient } from "./supabase/public";
import { SUPABASE_URL } from "./supabase/env";

export type MerchItem = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  createdAt: string;
};

/*
  Published merch for the public /merch page. Row Level Security only hands
  anonymous readers published rows, so a draft cannot leak here even if this
  query asked for it. `null` means the database could not be read, which the
  page reports instead of pretending the shop is empty.
*/
export async function loadPublishedMerch(): Promise<MerchItem[] | null> {
  const db = publicClient();
  if (!db) return null;
  const { data, error } = await db
    .from("merch")
    .select("id, name, description, price, image_path, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });
  if (error) {
    console.warn(`[merch] Supabase read failed: ${error.message}`);
    return null;
  }
  return data.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    price: r.price,
    imageUrl: r.image_path ? `${SUPABASE_URL}/storage/v1/object/public/merch/${r.image_path}` : null,
    createdAt: r.created_at,
  }));
}

/* Whether the nav should offer the Merch page at all (R-24: no link to an empty shop). */
export async function hasPublishedMerch() {
  const db = publicClient();
  if (!db) return false;
  const { count, error } = await db.from("merch").select("id", { count: "exact", head: true }).eq("published", true);
  return !error && (count ?? 0) > 0;
}
