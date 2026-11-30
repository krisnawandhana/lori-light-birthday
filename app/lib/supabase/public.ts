import "server-only";
import { createClient } from "@supabase/supabase-js";
import { hasSupabase, SUPABASE_KEY, SUPABASE_URL } from "./env";

/*
  Anonymous reads for the public page. No cookies, so the page stays static:
  it is built once, refreshed at most hourly, and immediately whenever an
  admin saves (revalidatePath in app/admin/actions.ts).
*/
export function publicClient() {
  if (!hasSupabase) return null;
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => fetch(input, { ...init, next: { revalidate: 3600 } }),
    },
  });
}
