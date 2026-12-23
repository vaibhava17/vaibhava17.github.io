import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Nav } from "@/components/sections/nav"
import { Footer } from "@/components/sections/footer"
import { ViewProvider } from "@/components/view/view-context"
import { ViewShell } from "@/components/view/view-shell"
import { PostList } from "@/components/writing/post-list"
import { ShareBar } from "@/components/writing/share-bar"
import { Toc } from "@/components/writing/toc"
import { formatDate, getPost, getPosts, TYPE_LABEL } from "@/lib/posts"
import { postMarkdown } from "@/lib/markdown"
import { SITE_URL } from "@/lib/seo"
import { profile } from "@/lib/data"

// Only the posts from generateStaticParams exist (static export). No `dynamicParams = false`:
// it breaks `next dev` under output: "export" in Next 14.
export function generateStaticParams() {
  return getPosts().map((p) => ({ slug: p.slug }))
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPost(params.slug)
  if (!post) return {}
  const url = `/writing/${post.slug}/`
  const image = post.image || "/og.png"
  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    alternates: { canonical: url, types: { "text/markdown": `${url}index.md` } },
    openGraph: {
      type: "article",
      url,
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      authors: [SITE_URL],
      tags: post.tags,
      images: [{ url: image, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
      images: [image],
    },
  }
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const post = getPost(params.slug)
  if (!post) notFound()
  const url = `${SITE_URL}/writing/${post.slug}/`
  // the two posts after this one in time order, wrapping round to the newest
  const all = getPosts()
  const at = all.findIndex((p) => p.slug === post.slug)
  const next = [...all.slice(at + 1), ...all.slice(0, at)].slice(0, 2)
  const linkedin = post.linkedin || `${post.title}\n\n${post.summary}`
  const ld = {
    "@context": "https://schema.org",
    "@type": post.type === "case-study" ? "TechArticle" : "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    ...(post.updated && { dateModified: post.updated }),
    keywords: post.tags.join(", "),
    url,
    mainEntityOfPage: url,
    image: `${SITE_URL}${post.image || "/og.png"}`,
    author: {
      "@id": `${SITE_URL}/#person`,
      "@type": "Person",
      name: profile.name,
      url: `${SITE_URL}/`,
    },
  }
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: "Writing", item: `${SITE_URL}/writing/` },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  }
  const faqLd = post.faq.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: post.faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null

  return (
    <ViewProvider>
      <div className="min-h-screen bg-background text-foreground">
        <Nav />
        <ViewShell markdown={postMarkdown(post)} source={`/writing/${post.slug}/index.md`}>
          <main id="main" className="wrap pb-24 pt-28 md:pt-36">
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
            />
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify(breadcrumbLd).replace(/</g, "\\u003c"),
              }}
            />
            {faqLd && (
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }}
              />
            )}
            <a href="/writing/" className="link py-1 text-graphite hover:text-foreground">
              All writing
            </a>
            <h1 className="mt-8 max-w-[24ch] text-[clamp(2rem,5vw,3.5rem)] font-semibold leading-[1.08] tracking-[-0.025em]">
              {post.title}
            </h1>
            <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-graphite">
              {post.summary}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-border pb-8 text-graphite">
              <p>
                {TYPE_LABEL[post.type]}, <time dateTime={post.date}>{formatDate(post.date)}</time>
                {post.updated && (
                  <>
                    {" "}
                    (updated <time dateTime={post.updated}>{formatDate(post.updated)}</time>)
                  </>
                )}
                , {post.readingMinutes} min read
              </p>
              <ShareBar url={url} linkedin={linkedin} />
            </div>
            <div className="mt-12 grid gap-16 lg:grid-cols-[minmax(0,44rem)_minmax(0,1fr)]">
              <article
                className="post-body min-w-0"
                dangerouslySetInnerHTML={{ __html: post.html }}
              />
              <aside className="hidden lg:block">
                {post.toc.length > 2 && <Toc items={post.toc} />}
              </aside>
            </div>
            {post.tags.length > 0 && (
              <p className="mt-12 text-sm text-graphite">Filed under {post.tags.join(", ")}.</p>
            )}
            <div className="mt-6">
              <ShareBar url={url} linkedin={linkedin} />
            </div>
            {next.length > 0 && (
              <section className="mt-24">
                <h2 className="mb-8 text-2xl font-semibold tracking-tight">Read next</h2>
                <PostList posts={next} />
              </section>
            )}
          </main>
        </ViewShell>
        <Footer />
      </div>
    </ViewProvider>
  )
}
