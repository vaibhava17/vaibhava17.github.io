"use client"

import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { ResumeButton } from "@/components/resume-button"
import { ViewToggle } from "@/components/view/view-toggle"
import { useView } from "@/components/view/view-context"

// Absolute links so the nav also works on /writing/ pages
const NAV_LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/writing/", label: "Writing" },
  { href: "/#experience", label: "Experience" },
  { href: "/#skills", label: "Skills" },
  { href: "/#contact", label: "Contact" },
]

export function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { view } = useView()
  const human = view === "human"

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open])

  return (
    <header
      className={`site-header fixed inset-x-0 top-0 z-50 transition-colors ${
        scrolled || open
          ? "border-b border-border bg-background/90 backdrop-blur-md"
          : "border-b border-transparent"
      }`}
    >
      <a
        href="#main"
        className="sr-only left-4 top-3 z-10 rounded bg-foreground px-4 py-2 text-background focus:not-sr-only focus:absolute"
      >
        Skip to content
      </a>
      <div className="wrap flex items-center justify-between gap-3 py-3.5">
        <a href="/" className="whitespace-nowrap font-semibold">
          <span className="sm:hidden">Vaibhav</span>
          <span className="hidden sm:inline">Vaibhav Agarwal</span>
        </a>

        <nav aria-label="Main" className={`hidden items-center gap-6 ${human ? "lg:flex" : ""}`}>
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-graphite hover:text-foreground"
            >
              {link.label}
            </a>
          ))}
          <ResumeButton className="text-sm text-graphite hover:text-foreground">
            Resume
          </ResumeButton>
        </nav>

        <div className="flex items-center gap-2">
          <ViewToggle />
          <ThemeToggle />
          {human && (
            <button
              onClick={() => setOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border lg:hidden"
              aria-label="Menu"
              aria-expanded={open}
              aria-controls="menu"
            >
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          )}
        </div>
      </div>

      {open && human && (
        <div id="menu" className="border-t border-border bg-background lg:hidden">
          <div className="wrap flex flex-col py-3">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="py-2.5 text-lg"
              >
                {link.label}
              </a>
            ))}
            <ResumeButton className="py-2.5 text-lg" onClick={() => setOpen(false)}>
              Resume
            </ResumeButton>
          </div>
        </div>
      )}
    </header>
  )
}
