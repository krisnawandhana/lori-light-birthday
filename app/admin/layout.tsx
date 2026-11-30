import type { Metadata } from "next";

/* The panel is for Lori's team only: kept out of search results. */
export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Lori Light admin" },
  robots: { index: false, follow: false },
};

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-svh flex-col bg-abyss">{children}</div>;
}
