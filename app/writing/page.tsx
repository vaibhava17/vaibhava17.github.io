import type { Metadata } from "next"
import { Nav } from "@/components/sections/nav"
import { Footer } from "@/components/sections/footer"
import { ViewProvider } from "@/components/view/view-context"
import { ViewShell } from "@/components/view/view-shell"
import { PostList } from "@/components/writing/post-list"
import { getPosts } from "@/lib/posts"
import { writingIndexMarkdown } from "@/lib/markdown"
import { profile } from "@/lib/data"

export const metadata: Metadata = {
  title: "Writing",
  description: `Blog posts and case studies by ${profile.name}: AI agents, RAG, production systems and what building them taught me.`,
  alternates: { canonical: "/writing/", types: { "text/markdown": "/writing/index.md" } },
}

export default function WritingIndex() {
  const posts = getPosts()
  return (
    <ViewProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Nav />
        <ViewShell markdown={writingIndexMarkdown()} source="/writing/index.md">
          <main id="main" className="wrap pb-24 pt-28 md:pt-40">
            <h1 className="text-[clamp(2.25rem,6vw,4.25rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
              Writing
            </h1>
            <p className="mt-5 max-w-[48ch] text-lg text-graphite">
              Blog posts and case studies: what I build, how it breaks, and what I learn.
            </p>
            <div className="mt-12">
              {posts.length ? (
                <PostList posts={posts} level="h2" />
              ) : (
                <p className="text-graphite">Nothing here yet.</p>
              )}
            </div>
          </main>
        </ViewShell>
        <Footer />
      </div>
    </ViewProvider>
  )
}
