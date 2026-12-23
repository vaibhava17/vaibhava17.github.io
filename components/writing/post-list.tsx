import { formatDate, TYPE_LABEL, type Post } from "@/lib/posts"

export function PostList({ posts, level: Heading = "h3" }: { posts: Post[]; level?: "h2" | "h3" }) {
  return (
    <div>
      {posts.map((p) => (
        <a
          key={p.slug}
          href={`/writing/${p.slug}/`}
          className="group grid gap-2 border-t border-border py-8 md:grid-cols-[16rem_1fr] md:gap-12"
        >
          <div className="text-sm leading-7 text-graphite">
            <time dateTime={p.date}>{formatDate(p.date)}</time>
            <div>
              {TYPE_LABEL[p.type]}, {p.readingMinutes} min
            </div>
          </div>
          <div>
            <Heading className="text-xl font-semibold leading-snug tracking-tight decoration-amber underline-offset-4 group-hover:underline">
              {p.title}
            </Heading>
            <p className="mt-2 max-w-[68ch] leading-relaxed text-graphite">{p.summary}</p>
          </div>
        </a>
      ))}
    </div>
  )
}
