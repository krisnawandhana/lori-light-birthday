import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "../../lib/admin/dal";
import { signOut } from "../actions";
import AdminTabs from "../_components/AdminTabs";
import { quietButton } from "../_components/ui";

/*
  Every panel page passes through here. The check is the database's answer
  to "is this account an admin", not the presence of a cookie. Signed in but
  not an admin, or the migration not run yet, gets a plain explanation
  instead of a broken panel.
*/
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const signOutButton = (
    <form action={signOut}>
      <button type="submit" className={quietButton}>
        Sign out
      </button>
    </form>
  );

  if (session.status !== "admin") {
    const message = {
      "not-admin": "This account is signed in, but it is not on the admin list. Ask whoever manages the Supabase project to add it.",
      "no-database": "The database tables are not set up yet. Run supabase/migrations/20261130000000_admin_cms.sql in the Supabase SQL Editor, then reload.",
      error: "The admin check could not reach the database. Try again in a moment.",
    }[session.status];
    return (
      <main id="main" className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-5 py-16">
        <h1 className="font-display text-4xl font-light text-pearl">No access yet</h1>
        <p className="mt-4 leading-relaxed text-text-secondary">{message}</p>
        {session.email && <p className="mt-2 text-sm text-text-secondary">Signed in as {session.email}</p>}
        <div className="mt-8">{signOutButton}</div>
      </main>
    );
  }

  return (
    <>
      <header className="border-b border-lilac/15 bg-abyss-deep/60">
        {/*
          Who is signed in sits under the name rather than beside the buttons,
          so on a phone the two buttons stay on one line with the name instead
          of wrapping onto rows of their own. Long addresses truncate; the full
          one is in the title.
        */}
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 pt-5 sm:px-8">
          <div className="min-w-0">
            <p className="font-display text-2xl leading-tight text-pearl">
              Lori <span className="italic text-lilac">Light</span>{" "}
              <span className="font-sans text-sm text-text-secondary">admin</span>
            </p>
            <p title={session.email ?? undefined} className="truncate text-xs text-text-secondary">
              {session.email}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/" className={quietButton}>
              View site
            </Link>
            {signOutButton}
          </div>
        </div>
        <div className="mx-auto mt-4 max-w-5xl px-5 sm:px-8">
          <AdminTabs />
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-10 sm:px-8">
        {children}
      </main>
    </>
  );
}
