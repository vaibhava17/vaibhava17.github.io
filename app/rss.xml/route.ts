import { SITE_URL } from "@/lib/seo"
import { getPosts } from "@/lib/posts"
import { profile } from "@/lib/data"

// Static at build time: /rss.xml, an RSS 2.0 feed of every post in content/posts.
export const dynamic = "force-static"

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

export function GET() {
  const posts = getPosts()
  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/writing/${p.slug}/`
      const pubDate = new Date(`${p.date}T00:00:00Z`).toUTCString()
      return [
        "  <item>",
        `    <title>${esc(p.title)}</title>`,
        `    <link>${url}</link>`,
        `    <guid isPermaLink="true">${url}</guid>`,
        `    <pubDate>${pubDate}</pubDate>`,
        `    <description>${esc(p.summary)}</description>`,
        "  </item>",
      ].join("\n")
    })
    .join("\n")
  const lastBuildDate = new Date(
    `${posts[0]?.date || new Date().toISOString().slice(0, 10)}T00:00:00Z`,
  ).toUTCString()
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0"><channel>\n` +
    `  <title>${esc(profile.name)}: Writing</title>\n` +
    `  <link>${SITE_URL}/writing/</link>\n` +
    `  <description>${esc(`Blog posts and case studies by ${profile.name}.`)}</description>\n` +
    `  <language>en</language>\n` +
    `  <lastBuildDate>${lastBuildDate}</lastBuildDate>\n` +
    `${items}\n` +
    `</channel></rss>\n`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
