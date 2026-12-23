/* eslint-disable @next/next/no-img-element */
import { flagshipProjects, otherProjects, type Project } from "@/lib/data"
import { slugify } from "@/lib/posts"
import { FIGURES } from "@/components/figures"

function Links({ project }: { project: Project }) {
  const links = [
    project.liveUrl && {
      href: project.liveUrl,
      label: project.liveUrl.includes("marketplace") ? "Install" : "Visit",
    },
    project.repoUrl && { href: project.repoUrl, label: "Code" },
    project.caseStudy && { href: project.caseStudy, label: "Read how it was built" },
  ].filter((l) => !!l)
  if (!links.length) return null
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map((l) => (
        <a
          key={l.href}
          href={l.href}
          {...(l.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
          className="link py-1"
        >
          {l.label}
          <span className="sr-only">: {project.title}</span>
        </a>
      ))}
    </div>
  )
}

// The ones with a write-up first
const more = [...otherProjects].sort((a, b) => Number(!!b.caseStudy) - Number(!!a.caseStudy))
const SHOWN = 6

function ProjectGrid({ projects }: { projects: Project[] }) {
  return (
    <div className="mt-8 grid gap-x-16 gap-y-10 md:grid-cols-2">
      {projects.map((project) => (
        <div key={project.title} className="flex gap-5">
          <div className="min-w-0 flex-1">
            <h4 className="font-medium">{project.title}</h4>
            <p className="mt-1 text-graphite">{project.tagline}.</p>
            <p className="mt-1 text-sm text-graphite">{project.tech.slice(0, 4).join(", ")}</p>
            <div className="mt-2 text-sm">
              <Links project={project} />
            </div>
          </div>
          {project.title === "Terra Toy" && (
            <img
              src="/work/terra-toy.webp"
              alt="The Terra Toy globe with red landmark pins across Europe, Africa and the Middle East"
              width={640}
              height={624}
              loading="lazy"
              className="h-28 w-28 shrink-0 rounded-lg object-cover sm:h-32 sm:w-32"
            />
          )}
        </div>
      ))}
    </div>
  )
}

export function Work() {
  return (
    <section id="work" data-md="flagship-projects" className="wrap pt-28 md:pt-40">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Selected work</h2>

      <div className="mt-10">
        {flagshipProjects.map((project) => {
          const Fig = FIGURES[project.title]
          return (
            <article
              key={project.title}
              data-md={slugify(project.title)}
              className="grid gap-8 border-t border-border py-12 md:py-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16"
            >
              <div>
                <h3 className="text-2xl font-semibold tracking-tight">{project.title}</h3>
                <p className="mt-2 text-lg leading-snug text-graphite">{project.tagline}</p>
                <p className="mt-6 leading-relaxed">{project.description}</p>
                <p className="mt-4 leading-relaxed">{project.value}</p>
                <div className="mt-6">
                  <Links project={project} />
                </div>
                <p className="mt-6 text-sm leading-relaxed text-graphite">
                  {project.status}. {project.tech.join(", ")}.
                </p>
              </div>
              {Fig && (
                <div className="min-w-0 lg:pt-1">
                  <Fig />
                </div>
              )}
            </article>
          )
        })}
      </div>

      <div data-md="other-projects" className="border-t border-border pt-12 md:pt-16">
        <h3 className="text-2xl font-semibold tracking-tight">More projects</h3>
        <ProjectGrid projects={more.slice(0, SHOWN)} />
        <details className="group mt-10">
          <summary className="link inline-block cursor-pointer list-none py-1 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{more.length - SHOWN} more projects</span>
            <span className="hidden group-open:inline">Show fewer</span>
          </summary>
          <ProjectGrid projects={more.slice(SHOWN)} />
        </details>
      </div>
    </section>
  )
}
