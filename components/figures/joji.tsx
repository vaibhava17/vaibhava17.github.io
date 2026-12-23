"use client"

import { useState } from "react"
import { Figure, pick } from "./frame"

// Real numbers from the Joji case study: 14 days of pull requests through the release pipeline.
const TOTAL = 223
const VIEWS = [
  { label: "Shipped", n: 200 },
  { label: "No fix rounds", n: 143 },
  { label: "Needed me", n: 88 },
]
const STAGES = ["Review", "Fix", "Staging", "QA", "Ship"]

export function JojiFigure() {
  const [v, setV] = useState(0)
  const { n } = VIEWS[v]
  return (
    <Figure caption="Every square is one pull request, over 14 days in November 2026.">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm" aria-label="Pipeline">
        {STAGES.map((s, i) => (
          <li key={s} className="flex items-center gap-2">
            {i > 0 && (
              <span aria-hidden className="text-graphite">
                →
              </span>
            )}
            {s}
          </li>
        ))}
      </ol>

      <div
        aria-hidden
        className="mt-5 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px] sm:grid-cols-[repeat(25,minmax(0,1fr))]"
      >
        {Array.from({ length: TOTAL }, (_, i) => (
          <span
            key={i}
            className={`aspect-square rounded-[2px] transition-colors duration-300 ${i < n ? "bg-signal" : "bg-border"}`}
            style={{ transitionDelay: `${i}ms` }}
          />
        ))}
      </div>

      <div
        className="mt-5 grid grid-cols-3 gap-2"
        role="group"
        aria-label="Show pull requests that"
      >
        {VIEWS.map((o, i) => (
          <button
            key={o.label}
            type="button"
            aria-pressed={i === v}
            onClick={() => setV(i)}
            className={pick(i === v)}
          >
            <span className="block text-xl font-semibold tabular-nums text-foreground">{o.n}</span>
            {o.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        {n} of {TOTAL} pull requests: {VIEWS[v].label}
      </p>
    </Figure>
  )
}
