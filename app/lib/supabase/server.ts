import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { SUPABASE_KEY, SUPABASE_URL } from "./env";

/*
  A client acting as the signed-in visitor, for the admin pages and Server
  Actions. Every query it makes is still filtered by Row Level Security, so a
  bug here cannot hand a non-admin write access. Create one per request.
*/
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          /* Server Components cannot set cookies; proxy.ts refreshes the session instead. */
        }
      },
    },
  });
}
