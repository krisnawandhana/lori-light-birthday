import { input } from "./ui";
import { ZONES } from "../../lib/admin/zones";

/*
  A visible label for every field, and errors tied to their input with
  aria-describedby so a screen reader reads them with the field, not as
  loose text somewhere on the page.
*/
export function Field({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-pearl">
        {label}
      </label>
      {hint && (
        <p id={`${id}-hint`} className="mt-0.5 text-xs text-text-secondary">
          {hint}
        </p>
      )}
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-blush">
          {error}
        </p>
      )}
    </div>
  );
}

/*
  Props that connect an input to its hint and error. A group that shows one
  error for several inputs (date and time) passes that error's id instead.
*/
export function describedBy(id: string, error?: string, hint?: boolean, errorId = `${id}-error`) {
  const ids = [hint && `${id}-hint`, error && errorId].filter(Boolean).join(" ");
  return { id, "aria-invalid": Boolean(error), "aria-describedby": ids || undefined };
}

/* Inside a date-and-time group the legend names the group, so the zone label can be for screen readers only. */
export function ZoneSelect({ id, defaultValue, hideLabel }: { id: string; defaultValue: string; hideLabel?: boolean }) {
  return (
    <div>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "block text-sm font-medium text-pearl"}>
        Zone
      </label>
      <select id={id} name="zone" defaultValue={defaultValue} className={input}>
        {Object.keys(ZONES).map((z) => (
          <option key={z} value={z}>
            {z}
          </option>
        ))}
      </select>
    </div>
  );
}

/* Result of the last save, announced to screen readers. */
export function FormStatus({ status, message }: { status: string; message?: string }) {
  if (!message || status === "idle") return null;
  return status === "error" ? (
    <p role="alert" className="text-sm text-blush">
      {message}
    </p>
  ) : (
    <p role="status" className="text-sm text-seafoam">
      {message}
    </p>
  );
}
