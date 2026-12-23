import { profile } from "@/lib/data"

const FILES = [
  { href: "/index.md", label: "Markdown" },
  { href: "/profile.json", label: "JSON" },
  { href: "/llms.txt", label: "llms.txt" },
  { href: "/rss.xml", label: "RSS" },
]

export function Footer() {
  return (
    <footer className="border-t border-border text-sm text-graphite">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-8">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <nav aria-label="Machine-readable versions" className="flex flex-wrap gap-x-5 gap-y-1">
          {FILES.map((f) => (
            <a key={f.href} href={f.href} className="py-1 hover:text-foreground">
              {f.label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  )
}
