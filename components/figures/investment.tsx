"use client"

import { useState } from "react"
import { Figure } from "./frame"

// Illustrative rubric. The point is the shape: a model may read, but fixed arithmetic decides.
const RUBRIC = [
  { name: "Thesis fit", max: 40, start: 34 },
  { name: "Team", max: 25, start: 14 },
  { name: "Market", max: 20, start: 12 },
  { name: "Traction", max: 15, start: 8 },
]
const VERDICTS = [
  { name: "Pass", from: 0 },
  { name: "Watch", from: 50 },
  { name: "Meeting", from: 75 },
]

export function InvestmentFigure() {
  const [scores, setScores] = useState(RUBRIC.map((r) => r.start))
  const total = scores.reduce((a, b) => a + b, 0)
  const verdict = VERDICTS.filter((v) => total >= v.from).pop()!
  return (
    <Figure caption="Move the scores. The same numbers always give the same verdict. Example weights.">
      <div className="space-y-4">
        {RUBRIC.map((r, i) => (
          <label key={r.name} className="grid grid-cols-[5.5rem_1fr_3.5rem] items-center gap-3">
            <span className="text-sm">{r.name}</span>
            <input
              type="range"
              min={0}
              max={r.max}
              value={scores[i]}
              onChange={(e) =>
                setScores((s) => s.map((x, n) => (n === i ? Number(e.target.value) : x)))
              }
              style={{ "--fill": `${(scores[i] / r.max) * 100}%` } as React.CSSProperties}
              className="range"
            />
            <span className="text-right text-sm tabular-nums text-graphite">
              {scores[i]}/{r.max}
            </span>
          </label>
        ))}
      </div>
      <div className="mt-6 border-t border-border pt-5">
        <div aria-hidden className="relative h-2 rounded-full bg-border">
          <div className="h-full rounded-full bg-signal" style={{ width: `${total}%` }} />
          {VERDICTS.slice(1).map((v) => (
            <span
              key={v.name}
              className="absolute -top-1 h-4 w-0.5 bg-foreground"
              style={{ left: `${v.from}%` }}
            />
          ))}
        </div>
        <div aria-hidden className="relative mt-3 h-5 text-sm">
          {VERDICTS.map((v) => (
            <span
              key={v.name}
              className={`absolute ${v === verdict ? "font-medium text-foreground" : "text-graphite"}`}
              style={{ left: `${v.from}%` }}
            >
              {v.name}
            </span>
          ))}
        </div>
        <p aria-live="polite" className="mt-4 text-lg font-semibold">
          {total} of 100: {verdict.name}
        </p>
      </div>
    </Figure>
  )
}
