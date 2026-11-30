"use client";

import { useEffect, useRef, useState } from "react";
import { card, primaryButton, quietButton } from "./ui";

/*
  The "add" form waits behind one button, so the list (what the team checks
  most) is what the page opens on. Opening moves focus into the panel and
  closing returns it to the button, so keyboard users are never left
  somewhere that just disappeared. An empty list opens it straight away:
  there is nothing else to do there.
*/
export function AddPanel({
  label,
  title,
  startOpen = false,
  children,
}: {
  label: string;
  title: string;
  startOpen?: boolean;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(startOpen);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);

  useEffect(() => {
    if (!moved.current) return;
    (open ? heading.current : opener.current)?.focus();
  }, [open]);

  const toggle = (next: boolean) => {
    moved.current = true;
    setOpen(next);
  };

  if (!open) {
    return (
      <button ref={opener} type="button" aria-expanded={false} onClick={() => toggle(true)} className={primaryButton}>
        <span aria-hidden="true" className="mr-2 text-lg leading-none">
          +
        </span>
        {label}
      </button>
    );
  }

  return (
    <section aria-labelledby="add-panel-title" className={`${card} border-lilac/40 p-5 sm:p-6`}>
      <div className="flex items-start justify-between gap-4">
        <h2 id="add-panel-title" ref={heading} tabIndex={-1} className="font-display text-2xl text-pearl outline-none">
          {title}
        </h2>
        <button type="button" aria-expanded onClick={() => toggle(false)} className={quietButton}>
          Close
        </button>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}
