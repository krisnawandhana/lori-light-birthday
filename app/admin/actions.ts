"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "../lib/admin/dal";
import { createClient } from "../lib/supabase/server";
import { isZone, toIso, type Zone } from "../lib/admin/zones";
import { videoId } from "../lib/youtube";

/*
  Every write in the admin panel. Each action checks for an admin itself:
  Server Actions are public endpoints, callable without the page, so the
  panel layout's check alone protects nothing. Row Level Security checks a
  third time in the database.

  Failed validation returns the submitted values, so React's automatic form
  reset puts them straight back instead of wiping what the admin typed.
*/

export type FormState = {
  status: "idle" | "ok" | "error";
  message?: string;
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const text = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

function valuesOf(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  fd.forEach((v, k) => {
    if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  });
  return out;
}

const invalid = (fd: FormData, errors: Record<string, string>): FormState => ({
  status: "error",
  message: "Check the highlighted fields.",
  errors,
  values: valuesOf(fd),
});

const failed = (fd: FormData, message: string): FormState => ({ status: "error", message, values: valuesOf(fd) });

async function adminOrNull() {
  const session = await getSession();
  return session?.status === "admin" ? session : null;
}

const NOT_ADMIN = "Your session has ended, or this account is not an admin. Sign in again.";

/* The public pages and the admin lists all show what was just saved. */
function refresh(adminPath: string) {
  revalidatePath("/");
  if (adminPath === "/admin/merch") revalidatePath("/merch");
  revalidatePath(adminPath);
}

function zoneOf(fd: FormData): Zone {
  const z = text(fd, "zone");
  return isZone(z) ? z : "WIB";
}

/* ------------------------------------------------------------------ auth -- */

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = text(fd, "email");
  const password = String(fd.get("password") ?? "");
  if (!email || !password) {
    return { status: "error", message: "Enter your email and password.", values: { email } };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    /* One message for both cases, so the form does not reveal which emails have accounts. */
    return { status: "error", message: "That email and password do not match an account.", values: { email } };
  }
  redirect("/admin");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/* -------------------------------------------------------------- schedule -- */

export async function saveEvent(_: FormState, fd: FormData): Promise<FormState> {
  const session = await adminOrNull();
  if (!session) return failed(fd, NOT_ADMIN);

  const id = text(fd, "id");
  const errors: Record<string, string> = {};

  const vid = videoId(text(fd, "link"));
  if (!vid) errors.link = "Paste a YouTube video link (youtu.be, /live/, or watch?v=).";

  const kind = text(fd, "kind");
  if (kind !== "Live" && kind !== "Premiere") errors.kind = "Choose Live or Premiere.";

  const startsAt = toIso(text(fd, "date"), text(fd, "time"), zoneOf(fd));
  if (!startsAt) errors.when = "Enter the date and the start time.";

  if (Object.keys(errors).length) return invalid(fd, errors);

  const row = { video_id: vid!, kind, starts_at: startsAt! };
  const { error } = id
    ? await session.supabase.from("events").update(row).eq("id", id)
    : await session.supabase.from("events").insert(row);
  if (error) return failed(fd, `Could not save: ${error.message}`);

  refresh("/admin/schedule");
  return { status: "ok", message: id ? "Saved." : "Added to the schedule." };
}

export async function deleteEvent(fd: FormData) {
  const session = await adminOrNull();
  if (!session) return;
  await session.supabase.from("events").delete().eq("id", text(fd, "id"));
  refresh("/admin/schedule");
}

/* --------------------------------------------------------------- content -- */

export async function saveFeatured(_: FormState, fd: FormData): Promise<FormState> {
  const session = await adminOrNull();
  if (!session) return failed(fd, NOT_ADMIN);

  const id = text(fd, "id");
  const errors: Record<string, string> = {};

  const vid = videoId(text(fd, "link"));
  if (!vid) errors.link = "Paste a YouTube video link (youtu.be, /live/, or watch?v=).";

  /* The premiere time is optional, but half of one is a mistake. */
  const date = text(fd, "date");
  const time = text(fd, "time");
  let premieresAt: string | null = null;
  if (date || time) {
    premieresAt = toIso(date, time, zoneOf(fd));
    if (!premieresAt) errors.when = "Enter both the date and the time, or leave both empty.";
  }

  const order = Number(text(fd, "sort_order") || "0");
  if (!Number.isInteger(order)) errors.sort_order = "Use a whole number.";

  if (Object.keys(errors).length) return invalid(fd, errors);

  const row = { video_id: vid!, premieres_at: premieresAt, sort_order: order };
  const { error } = id
    ? await session.supabase.from("featured_videos").update(row).eq("id", id)
    : await session.supabase.from("featured_videos").insert(row);
  if (error) return failed(fd, `Could not save: ${error.message}`);

  refresh("/admin/content");
  return { status: "ok", message: id ? "Saved." : "Added to the Content section." };
}

export async function deleteFeatured(fd: FormData) {
  const session = await adminOrNull();
  if (!session) return;
  await session.supabase.from("featured_videos").delete().eq("id", text(fd, "id"));
  refresh("/admin/content");
}

/* ----------------------------------------------------------------- merch -- */

const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const MAX_IMAGE = 5 * 1024 * 1024;

export async function saveMerch(_: FormState, fd: FormData): Promise<FormState> {
  const session = await adminOrNull();
  if (!session) return failed(fd, NOT_ADMIN);
  const { supabase } = session;

  const id = text(fd, "id");
  const errors: Record<string, string> = {};

  const name = text(fd, "name");
  if (!name) errors.name = "Give the item a name.";
  else if (name.length > 120) errors.name = "Keep the name under 120 characters.";

  const description = text(fd, "description");
  if (description.length > 2000) errors.description = "Keep the description under 2000 characters.";

  /* Accepts "150000", "150.000", or "Rp 150.000". */
  const priceDigits = text(fd, "price").replace(/[^\d]/g, "");
  const price = Number(priceDigits);
  if (!priceDigits) errors.price = "Enter the price in rupiah.";
  else if (price > 100_000_000) errors.price = "That price looks too high. Enter it in rupiah.";

  const image = fd.get("image");
  const hasImage = image instanceof File && image.size > 0;
  if (hasImage) {
    if (!IMAGE_TYPES[image.type]) errors.image = "Use a JPG, PNG, or WebP image.";
    else if (image.size > MAX_IMAGE) errors.image = "The image is over 5 MB. Export it smaller and try again.";
  }

  /* A draft can wait for its photo; a published item cannot show fans an empty card. */
  const publishing = fd.get("published") === "on";
  if (publishing && !hasImage && !text(fd, "current_image") && !errors.image) {
    errors.image = "Add an image before publishing, or untick Published to save a draft.";
  }

  if (Object.keys(errors).length) return invalid(fd, errors);

  let imagePath: string | undefined;
  if (hasImage) {
    imagePath = `${crypto.randomUUID()}.${IMAGE_TYPES[image.type]}`;
    const { error } = await supabase.storage.from("merch").upload(imagePath, image, {
      contentType: image.type,
      upsert: false,
    });
    if (error) return failed(fd, `The image could not be uploaded: ${error.message}`);
  }

  const previousImage = text(fd, "current_image");
  /*
    Only what the panel edits. The table's PO-window, order-link, and sort
    columns are left as they are: ordering goes through MERCH_ORDER_URL.
  */
  const row = {
    name,
    description: description || null,
    price,
    published: publishing,
    ...(imagePath ? { image_path: imagePath } : {}),
  };

  const { error } = id
    ? await supabase.from("merch").update(row).eq("id", id)
    : await supabase.from("merch").insert(row);

  if (error) {
    /* Do not leave an orphaned upload behind when the row was not saved. */
    if (imagePath) await removeImage(supabase, imagePath);
    return failed(fd, `Could not save: ${error.message}`);
  }
  /* The row now points at the new image, so the old one can go. */
  if (imagePath && previousImage) await removeImage(supabase, previousImage);

  refresh("/admin/merch");
  return { status: "ok", message: id ? "Saved." : "Added to the merch list." };
}

export async function deleteMerch(fd: FormData) {
  const session = await adminOrNull();
  if (!session) return;
  const id = text(fd, "id");
  const { data } = await session.supabase.from("merch").select("image_path").eq("id", id).single();
  const { error } = await session.supabase.from("merch").delete().eq("id", id);
  if (!error && data?.image_path) await removeImage(session.supabase, data.image_path);
  refresh("/admin/merch");
}

/*
  Storage does not report a removal it was not allowed to make: it returns an
  empty list, no error. That is how orphaned images went unnoticed before the
  admins' SELECT policy existed, so both cases are logged here. The item
  itself is already saved or deleted; a stray file is not worth failing the
  admin's action over.
*/
async function removeImage(supabase: Awaited<ReturnType<typeof createClient>>, path: string) {
  const { data, error } = await supabase.storage.from("merch").remove([path]);
  if (error || !data?.length) {
    console.error(`[merch] image not removed from storage: ${path}${error ? ` (${error.message})` : " (not permitted or missing)"}`);
  }
}
