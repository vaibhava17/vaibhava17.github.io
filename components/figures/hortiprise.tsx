/* eslint-disable @next/next/no-img-element */
export function HortipriseFigure() {
  return (
    <figure className="min-w-0">
      <a
        href="https://hortiprise.com"
        target="_blank"
        rel="noopener noreferrer"
        className="block overflow-hidden rounded-lg border border-border bg-white"
      >
        <img
          src="/work/hortiprise-dashboard.webp"
          alt="The Hortiprise dashboard: sales, orders, active batches, germination rate and a sales trend chart"
          width={1400}
          height={945}
          loading="lazy"
          decoding="async"
          className="h-auto w-full"
        />
      </a>
      <figcaption className="mt-3 text-sm text-graphite">
        The Hortiprise dashboard, as shown on hortiprise.com.
      </figcaption>
    </figure>
  )
}
