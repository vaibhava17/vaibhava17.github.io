/** A project figure: the thing itself on a panel, one line under it saying what you are looking at. */
export function Figure({ caption, children }: { caption: string; children: React.ReactNode }) {
  return (
    <figure className="min-w-0">
      <div className="rounded-lg border border-border bg-card p-4 sm:p-6">{children}</div>
      <figcaption className="mt-3 text-sm text-graphite">{caption}</figcaption>
    </figure>
  )
}

export const pick = (on: boolean) =>
  `rounded border px-3 py-2 text-left text-sm transition-colors ${
    on
      ? "border-amber bg-amber/10 text-foreground"
      : "border-border text-graphite hover:border-foreground/40 hover:text-foreground"
  }`
