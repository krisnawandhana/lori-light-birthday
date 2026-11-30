"use client";

import { useId, useState } from "react";
import { DeleteButton } from "./DeleteButton";
import { card, quietButton } from "./ui";

/*
  One item in a panel list. The summary sits left, Edit and Delete sit right
  on one line, and the editor opens full width underneath, so a list of
  twenty stays scannable instead of every row carrying a stack of buttons.
  The editor stays mounted while closed: anything half-typed survives closing
  and reopening it.
*/
export function EditableRow({
  children,
  editor,
  name,
  deleteAction,
  id,
  what,
}: {
  children: React.ReactNode;
  editor: React.ReactNode;
  name: string;
  deleteAction: (fd: FormData) => Promise<void>;
  id: string;
  what: string;
}) {
  const [editing, setEditing] = useState(false);
  const panelId = useId();

  return (
    <li className={`${card} p-4 transition-colors ${editing ? "border-lilac/40" : ""}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="flex min-w-0 flex-1 gap-4">{children}</div>
        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
          <button
            type="button"
            aria-expanded={editing}
            aria-controls={panelId}
            onClick={() => setEditing((e) => !e)}
            className={`${quietButton} ${editing ? "bg-lilac/10" : ""}`}
          >
            {editing ? "Close" : "Edit"}
            <span className="sr-only"> {name}</span>
          </button>
          <DeleteButton action={deleteAction} id={id} what={what} />
        </div>
      </div>
      <div id={panelId} hidden={!editing} className="mt-4 border-t border-lilac/15 pt-5">
        {editor}
      </div>
    </li>
  );
}
