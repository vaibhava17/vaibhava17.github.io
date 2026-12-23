/* eslint-disable @next/next/no-img-element */
import { experience, profile } from "@/lib/data"
import { ResumeButton } from "@/components/resume-button"

const job = experience[0]
// Results with a real baseline first; "0% -> 95%" is a reduction, so it has nothing to strike out.
const results = [...(job.metrics ?? [])].sort(
  (a, b) => Number(a.from === "0%") - Number(b.from === "0%"),
)

export function Hero() {
  return (
    <section className="wrap pt-28 md:pt-36">
      <div className="flex items-center gap-4">
        <img
          src="/avatar.jpg"
          alt=""
          width={56}
          height={56}
          className="h-14 w-14 rounded-full border border-border"
        />
        <div>
          <div className="font-medium">{profile.name}</div>
          <div className="text-graphite">{profile.role}</div>
        </div>
      </div>

      <h1 className="mt-8 max-w-[20ch] text-[clamp(2.25rem,6vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
        I ship autonomous AI agents, production SaaS and developer tools.
      </h1>

      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
        <a
          href="#work"
          className="rounded bg-foreground px-5 py-3 font-medium text-background transition-opacity hover:opacity-85"
        >
          See the work
        </a>
        <ResumeButton className="link py-3">Download resume</ResumeButton>
        <a href="#contact" className="link py-3">
          Get in touch
        </a>
      </div>

      <div className="mt-16 border-t border-border md:mt-20">
        <dl>
          {results.map((m, i) => (
            <div
              key={m.label}
              style={{ "--d": `${0.25 + i * 0.18}s` } as React.CSSProperties}
              className="flex flex-col gap-1 border-b border-border py-4 sm:flex-row-reverse sm:items-baseline sm:justify-end sm:gap-8"
            >
              <dt className="text-graphite sm:text-lg">{m.label}</dt>
              <dd className="flex gap-[0.6em] font-mono text-[clamp(2rem,5vw,3.25rem)] font-medium leading-none tracking-tight sm:w-[7.2em] sm:shrink-0">
                {m.from !== "0%" && (
                  <span className="strike">
                    <span className="sr-only">from </span>
                    {m.from}
                  </span>
                )}
                <span className="land text-diff-add">
                  {m.from !== "0%" && <span className="sr-only">to </span>}
                  {m.to}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-graphite">
          At {job.company}, on a system handling 8,000-10,000 model calls a week with under 1%
          failing.
        </p>
      </div>
    </section>
  )
}
