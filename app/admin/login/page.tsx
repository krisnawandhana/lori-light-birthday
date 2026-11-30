import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "../_components/forms";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main id="main" className="flex flex-1 items-center justify-center px-5 py-16">
      <div className="w-full max-w-sm">
        <p className="font-display text-xl italic text-lilac">Lori Light</p>
        <h1 className="mt-1 font-display text-4xl font-light text-pearl">Admin sign in</h1>
        <p className="mt-3 text-sm leading-relaxed text-text-secondary">
          For Lori&apos;s team. Accounts are added in Supabase; there is no sign-up here.
        </p>
        <div className="mt-8">
          <LoginForm />
        </div>
        {/* The header logo leads here, so a fan who expected the home page needs an obvious way back. */}
        <p className="mt-8 text-center text-sm text-text-secondary">
          Not on the team?{" "}
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-pearl underline decoration-lilac/50 underline-offset-4 hover:decoration-lilac"
          >
            Back to the site
          </Link>
        </p>
      </div>
    </main>
  );
}
