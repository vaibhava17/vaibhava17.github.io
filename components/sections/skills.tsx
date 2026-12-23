import { skillCategories } from "@/lib/data"

/** Skills by where they were used. Self-rated levels stay in the data; evidence says more than dots. */
export function Skills() {
  return (
    <section id="skills" data-md="skills" className="wrap pt-28 md:pt-36">
      <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
        Skills, and where I used them
      </h2>

      <div className="mt-10">
        {skillCategories.map((category) => {
          const proven = category.skills.filter((s) => s.context)
          const rest = category.skills.filter((s) => !s.context)
          return (
            <div
              key={category.name}
              className="grid gap-5 border-t border-border py-10 md:grid-cols-[16rem_1fr] md:gap-12"
            >
              <h3 className="text-lg font-semibold leading-snug">{category.name}</h3>
              <div>
                <dl className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
                  {proven.map((skill) => (
                    <div key={skill.name}>
                      <dt className="font-medium">{skill.name}</dt>
                      <dd className="mt-1 text-sm leading-relaxed text-graphite">
                        {skill.context}
                      </dd>
                    </div>
                  ))}
                </dl>
                {rest.length > 0 && (
                  <p className="mt-6 text-sm leading-relaxed text-graphite">
                    Also: {rest.map((s) => s.name).join(", ")}.
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
