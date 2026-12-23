import { profile, links } from "@/lib/data"
import { ResumeButton } from "@/components/resume-button"

const elsewhere = [
  { label: "LinkedIn", href: links.linkedin },
  { label: "GitHub", href: links.github },
  { label: "Hortiprise", href: links.hortiprise },
  { label: "DiffCommit AI", href: links.diffcommit },
]

export function Contact() {
  return (
    <section id="contact" className="mt-28 border-t border-border md:mt-36">
      <div className="wrap py-20 md:py-28">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Get in touch</h2>
        <p className="mt-4 max-w-[48ch] text-lg text-graphite">
          Open to {profile.openTo.replace(/^Senior/, "senior")}. Based in {profile.location}.
        </p>
        <a
          href={`mailto:${profile.email}`}
          className="link mt-10 inline-block break-all text-[clamp(1.25rem,4.2vw,2.75rem)] font-medium tracking-tight"
        >
          {profile.email}
        </a>
        <div className="mt-10 flex flex-wrap gap-x-7 gap-y-2">
          {elsewhere.map((l) => (
            <a
              key={l.label}
              href={l.href}
              target="_blank"
              rel="noopener noreferrer"
              className="link py-1"
            >
              {l.label}
            </a>
          ))}
          <ResumeButton className="link py-1">Resume (PDF)</ResumeButton>
        </div>
      </div>
    </section>
  )
}
