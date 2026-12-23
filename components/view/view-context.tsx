"use client"

import { createContext, useCallback, useContext, useEffect, useState } from "react"
import { flushSync } from "react-dom"

export type View = "human" | "machine"

const ViewContext = createContext<{ view: View; setView: (v: View) => void }>({
  view: "human",
  setView: () => {},
})

const HEADER = 96 // fixed nav plus breathing room

/** Where the reader is: the [data-md] markers above the top third of the screen, nearest first. */
function currentPlace(): string[] {
  if (window.scrollY < 120) return []
  return [...document.querySelectorAll<HTMLElement>("[data-md]")]
    .filter((el) => el.getBoundingClientRect().top <= window.innerHeight / 3)
    .map((el) => el.dataset.md!)
    .reverse()
}

/** Scrolls to the nearest of those places this view also has (the Markdown marks more headings than the page). */
function goTo(places: string[]) {
  const here = new Map(
    [...document.querySelectorAll<HTMLElement>("[data-md]")]
      .reverse()
      .map((el) => [el.dataset.md!, el]),
  )
  const el = places.map((p) => here.get(p)).find(Boolean)
  const top = el ? el.getBoundingClientRect().top + window.scrollY - HEADER : 0
  window.scrollTo({ top, behavior: "instant" })
}

/**
 * Human or machine view of the same page. The URL is the state (?view=machine), so either view can be linked.
 * Switching keeps your place: both views mark the same headings with data-md.
 */
export function ViewProvider({ children }: { children: React.ReactNode }) {
  const [view, setViewState] = useState<View>("human")

  useEffect(() => {
    const read = () =>
      setViewState(
        new URLSearchParams(window.location.search).get("view") === "machine" ? "machine" : "human",
      )
    read()
    // set before first paint by the script in app/layout.tsx, so a ?view=machine link never flashes the human page
    delete document.documentElement.dataset.pending
    window.addEventListener("popstate", read)
    return () => window.removeEventListener("popstate", read)
  }, [])

  const setView = useCallback((v: View) => {
    const place = currentPlace()
    const url = new URL(window.location.href)
    if (v === "machine") url.searchParams.set("view", "machine")
    else url.searchParams.delete("view")
    url.hash = ""

    const swap = () => {
      window.history.pushState(null, "", url)
      flushSync(() => setViewState(v))
      goTo(place)
    }
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!doc.startViewTransition || still) return swap()
    document.documentElement.dataset.to = v // direction of the wipe, see globals.css
    doc.startViewTransition(swap)
  }, [])

  return <ViewContext.Provider value={{ view, setView }}>{children}</ViewContext.Provider>
}

export const useView = () => useContext(ViewContext)
