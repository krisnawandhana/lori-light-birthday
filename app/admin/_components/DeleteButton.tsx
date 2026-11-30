"use client";

import { useState } from "react";
import { dangerButton, quietButton } from "./ui";

/*
  Two steps, no browser dialog: the first click arms it, the second deletes.
  "Keep it" puts it back. Deleting is permanent, so one stray click must not
  be enough.
*/
export function DeleteButton({
  action,
  id,
  what,
}: {
  action: (fd: FormData) => Promise<void>;
  id: string;
  what: string;
}) {
  const [armed, setArmed] = useState(false);

  if (!armed) {
    return (
      <button type="button" className={quietButton} onClick={() => setArmed(true)}>
        Delete
      </button>
    );
  }

  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={dangerButton} autoFocus>
        Delete {what}
      </button>
      <button type="button" className={quietButton} onClick={() => setArmed(false)}>
        Keep it
      </button>
    </form>
  );
}
