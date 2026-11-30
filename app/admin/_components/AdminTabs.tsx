"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/admin/schedule", label: "Schedule" },
  { href: "/admin/content", label: "Content" },
  { href: "/admin/merch", label: "Merch PO" },
];

export default function AdminTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Admin sections" className="-mb-px flex gap-1 overflow-x-auto">
      {TABS.map((t) => {
        const current = path.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={current ? "page" : undefined}
            className={`inline-flex min-h-11 items-center whitespace-nowrap border-b-2 px-4 text-sm transition-colors ${
              current
                ? "border-lilac text-pearl"
                : "border-transparent text-text-secondary hover:text-pearl"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
