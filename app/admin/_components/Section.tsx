/* Shared page furniture for the panel. */
export function PageHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-4xl font-light text-pearl">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-text-secondary">{children}</p>
    </div>
  );
}

export function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="mt-8 rounded-md border border-blush/50 p-4 text-sm text-pearl">
      Could not load this list: {message}
    </p>
  );
}
