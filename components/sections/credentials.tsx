import { education, certifications, community } from "@/lib/data"

const columns = [
  {
    title: "Education",
    items: education.map((e) => ({
      name: `${e.degree}, ${e.area}`,
      where: e.school,
      when: `${e.period}, ${e.grade}`,
    })),
  },
  {
    title: "Certifications",
    items: certifications.map((c) => ({ name: c.title, where: c.issuer, when: c.year })),
  },
  {
    title: "Community",
    items: community.map((c) => ({ name: c.organization, where: c.role, when: c.period })),
  },
]

export function Credentials() {
  return (
    <section data-md="education" className="wrap pt-16">
      <div className="grid gap-12 border-t border-border pt-10 md:grid-cols-3">
        {columns.map((column) => (
          <div key={column.title}>
            <h2 className="text-lg font-semibold">{column.title}</h2>
            <ul className="mt-5 space-y-5">
              {column.items.map((item) => (
                <li key={item.name}>
                  <div className="font-medium leading-snug">{item.name}</div>
                  <div className="mt-1 text-sm text-graphite">{item.where}</div>
                  <div className="text-sm text-graphite">{item.when}</div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
