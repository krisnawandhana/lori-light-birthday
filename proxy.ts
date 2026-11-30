import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { SUPABASE_KEY, SUPABASE_URL } from "./app/lib/supabase/env";

/*
  Admin routes only. Two jobs, both cheap:
  1. Keep the Supabase session fresh: an expired access token is refreshed
     here and the new cookies go out with the response.
  2. An optimistic redirect: no session goes to the login page, a session on
     the login page goes to the panel.
  This is not the security check. Every admin page and Server Action asks the
  database whether the caller is an admin (app/lib/admin/dal.ts), and Row
  Level Security enforces it again on every write.
*/
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        list.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        /* Responses that set auth cookies must never be cached and served to someone else. */
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims);
  const onLogin = request.nextUrl.pathname === "/admin/login";

  const redirectTo = (path: string) => {
    const target = NextResponse.redirect(new URL(path, request.url));
    response.cookies.getAll().forEach((c) => target.cookies.set(c));
    return target;
  };

  if (!signedIn && !onLogin) return redirectTo("/admin/login");
  if (signedIn && onLogin) return redirectTo("/admin");
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
