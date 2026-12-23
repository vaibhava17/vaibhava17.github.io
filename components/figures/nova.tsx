"use client"

import { useState } from "react"
import { Figure, pick } from "./frame"

// How a message is triaged: the cheapest check that can settle it does, and a model is only called when none can.
const STEPS = [
  { name: "Seen it already?", how: "Hash match, no model" },
  { name: "Known pattern?", how: "Fixed rules, no model" },
  { name: "Needs reading", how: "Routed to Bedrock, OpenAI or Gemini" },
  { name: "Needs judgement", how: "Handed to a person" },
]

const SAMPLES = [
  { text: "Portal is down for me too", stop: 0, result: "Joined to the open ticket", calls: 0 },
  { text: "Please reset my password", stop: 1, result: "Ticket opened in Chatwoot", calls: 0 },
  {
    text: "EMI shows twice since yesterday, only on mobile",
    stop: 2,
    result: "Read, classified, ticket opened",
    calls: 1,
  },
  {
    text: "Customer is disputing the disbursed amount",
    stop: 3,
    result: "Escalated with the thread attached",
    calls: 1,
  },
]

export function NovaFigure() {
  const [i, setI] = useState(0)
  const s = SAMPLES[i]
  return (
    <Figure caption="Pick a message to see where it stops. Simplified, with made-up messages.">
      <div className="grid gap-2 sm:grid-cols-2" role="group" aria-label="Sample messages">
        {SAMPLES.map((m, n) => (
          <button
            key={m.text}
            type="button"
            aria-pressed={n === i}
            onClick={() => setI(n)}
            className={pick(n === i)}
          >
            {m.text}
          </button>
        ))}
      </div>

      <ol className="mt-6">
        {STEPS.map((step, n) => {
          const reached = n <= s.stop
          const here = n === s.stop
          return (
            <li key={step.name} className="relative flex gap-4 pb-5 last:pb-0">
              {n < STEPS.length - 1 && (
                <span
                  aria-hidden
                  className={`absolute bottom-0 left-[5px] top-3 w-0.5 transition-colors duration-300 ${n < s.stop ? "bg-signal" : "bg-border"}`}
                />
              )}
              <span
                aria-hidden
                className={`relative mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 transition-colors duration-300 ${
                  here
                    ? "border-signal bg-signal"
                    : reached
                      ? "border-signal bg-card"
                      : "border-border bg-card"
                }`}
              />
              <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4">
                <span className={reached ? "font-medium" : "text-graphite"}>{step.name}</span>
                <span className="text-sm text-graphite">{step.how}</span>
              </div>
            </li>
          )
        })}
      </ol>

      <p
        aria-live="polite"
        className="mt-6 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-border pt-4"
      >
        <span className="font-medium">{s.result}</span>
        <span className={`text-sm ${s.calls ? "text-amber" : "text-diff-add"}`}>
          {s.calls ? "1 model call" : "0 model calls"}
        </span>
      </p>
    </Figure>
  )
}
