import type { Metadata } from "next"

export const metadata: Metadata = { title: "Page not found", robots: { index: false } }

export default function NotFound() {
  return (
    <main className="wrap flex min-h-screen flex-col justify-center py-24">
      <h1 className="text-[clamp(2.25rem,6vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
        There is no page here.
      </h1>
      <p className="mt-5 max-w-[48ch] text-lg text-graphite">
        The link may be old, or the post may have been unpublished.
      </p>
      <div className="mt-9 flex gap-6">
        <a href="/" className="link py-1">
          Home
        </a>
        <a href="/writing/" className="link py-1">
          All writing
        </a>
      </div>
    </main>
  )
}
