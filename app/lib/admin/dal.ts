import "server-only";
import { cache } from "react";
import { createClient } from "../supabase/server";

/*
  The one place that decides who is an admin (Data Access Layer). Asked by
  the panel layout and again by every Server Action, because an action is a
  public endpoint and can be called without ever loading the page. The answer
  comes from the database (public.is_admin), not from anything the browser
  sends.

  "no-database" means the migration has not been run yet, so the panel can
  say so instead of claiming the account is not an admin.
*/
export type AdminStatus = "admin" | "not-admin" | "no-database" | "error";

export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims) return null;

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  const status: AdminStatus = error
    ? error.code === "PGRST202"
      ? "no-database"
      : "error"
    : isAdmin === true
      ? "admin"
      : "not-admin";

  return {
    supabase,
    userId: claims.sub,
    email: typeof claims.email === "string" ? claims.email : null,
    status,
  };
});

/*
  "Now" for one request. Admin pages render per request (they read the
  session cookie); memoising the clock keeps every comparison in a render on
  the same instant, which is what React's purity rule is after.
*/
export const requestTime = cache(() => Date.now());
