import { experience } from "@/lib/data"

const SHOWN = 3

function Highlights({ lines }: { lines: string[] }) {
  return (
    <ul className="space-y-3">
      {lines.map((line) => (
        <li key={line} className="max-w-[68ch] leading-relaxed">
          {line}
        </li>
      ))}
    </ul>
  )
}

export function Experience() {
  return (
    <section id="experience" data-md="experience" className="wrap pt-28 md:pt-36">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Experience</h2>

      <div className="mt-10">
        {experience.map((job) => (
          <article
            key={job.company}
            className="grid gap-5 border-t border-border py-10 md:grid-cols-[16rem_1fr] md:gap-12"
          >
            <div>
              <h3 className="text-lg font-semibold">
                {job.website ? (
                  <a
                    href={job.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline hover:decoration-amber hover:underline-offset-4"
                  >
                    {job.company}
                  </a>
                ) : (
                  job.company
                )}
              </h3>
              <p className="mt-1">{job.role}</p>
              <p className="mt-2 text-sm text-graphite">{job.period}</p>
              <p className="text-sm text-graphite">{job.location}</p>
            </div>

            <div>
              <Highlights lines={job.highlights.slice(0, SHOWN)} />
              {job.highlights.length > SHOWN && (
                <details className="group mt-3">
                  <summary className="link inline-block cursor-pointer list-none py-1 text-graphite hover:text-foreground [&::-webkit-details-marker]:hidden">
                    <span className="group-open:hidden">
                      {job.highlights.length - SHOWN} more from {job.company}
                    </span>
                    <span className="hidden group-open:inline">Show less</span>
                  </summary>
                  <div className="mt-3">
                    <Highlights lines={job.highlights.slice(SHOWN)} />
                  </div>
                </details>
              )}
              <p className="mt-5 max-w-[68ch] text-sm leading-relaxed text-graphite">
                {job.tech.join(", ")}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
