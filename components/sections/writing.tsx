import { getPosts } from "@/lib/posts"
import { PostList } from "@/components/writing/post-list"

/** Home page: the latest posts. */
export function Writing() {
  const all = getPosts()
  if (!all.length) return null
  return (
    <section id="writing" data-md="writing" className="wrap pt-28 md:pt-36">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">Writing</h2>
        <a href="/writing/" className="link shrink-0 py-1">
          All {all.length} posts
        </a>
      </div>
      <div className="mt-10">
        <PostList posts={all.slice(0, 3)} />
      </div>
    </section>
  )
}
