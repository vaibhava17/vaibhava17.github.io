"use client"

import { useEffect, useState } from "react"

/** Section list beside a long post, marking the one being read. */
export function Toc({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState("")

  useEffect(() => {
    const heads = items.flatMap((i) => document.getElementById(i.id) ?? [])
    const onScroll = () =>
      setActive(heads.filter((h) => h.getBoundingClientRect().top < 160).pop()?.id ?? "")
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [items])

  return (
    <nav aria-label="On this page" className="sticky top-28 text-sm leading-snug">
      <ul className="space-y-3">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              className={
                active === i.id ? "font-medium text-amber" : "text-graphite hover:text-foreground"
              }
            >
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
