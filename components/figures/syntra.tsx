"use client"

import { useState } from "react"
import { Figure } from "./frame"

// A made-up repository: chunks per file, and which of them an edit touches.
const FILES = [
  { name: "auth/session.py", chunks: 14, edit: [4, 5] },
  { name: "api/routes.py", chunks: 22, edit: [9, 10, 11] },
  { name: "billing/invoice.py", chunks: 18, edit: [2] },
  { name: "workers/ingest.py", chunks: 11, edit: [6, 7] },
  { name: "docs/setup.md", chunks: 7, edit: [0] },
]
const TOTAL = FILES.reduce((n, f) => n + f.chunks, 0)

export function SyntraFigure() {
  const [edited, setEdited] = useState<number[]>([1])
  const redone = edited.reduce((n, i) => n + FILES[i].edit.length, 0)
  const toggle = (i: number) =>
    setEdited((e) => (e.includes(i) ? e.filter((x) => x !== i) : [...e, i]))

  return (
    <Figure caption="Edit a file and only its changed chunks are embedded again. Example repository.">
      <div role="group" aria-label="Files to edit" className="-mx-2">
        {FILES.map((f, i) => {
          const on = edited.includes(i)
          return (
            <button
              key={f.name}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(i)}
              className="group block w-full rounded px-2 py-2.5 text-left transition-colors hover:bg-muted"
            >
              <span className="flex items-baseline justify-between gap-3">
                <span className="font-mono text-[0.8125rem]">{f.name}</span>
                <span
                  className={`text-sm ${on ? "text-amber" : "text-graphite group-hover:text-foreground"}`}
                >
                  {on ? "edited" : "edit"}
                </span>
              </span>
              <span aria-hidden className="mt-2 flex gap-[3px]">
                {Array.from({ length: 22 }, (_, c) => (
                  <span
                    key={c}
                    className={`h-3 flex-1 rounded-[2px] transition-colors duration-300 ${
                      c >= f.chunks
                        ? "bg-transparent"
                        : on && f.edit.includes(c)
                          ? "bg-signal"
                          : "bg-graphite/40"
                    }`}
                  />
                ))}
              </span>
            </button>
          )
        })}
      </div>
      <p
        aria-live="polite"
        className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-border pt-4"
      >
        <span className="font-medium">
          {redone} of {TOTAL} chunks embedded again
        </span>
        <span className="text-sm text-diff-add">{TOTAL - redone} reused</span>
      </p>
    </Figure>
  )
}
