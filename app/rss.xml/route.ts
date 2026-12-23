import { SITE_URL } from "@/lib/seo"
import { getPosts } from "@/lib/posts"
import { profile } from "@/lib/data"

// Static at build time: /rss.xml, an RSS 2.0 feed of every post in content/posts.
export const dynamic = "force-static"

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")

// Feed readers show the post away from the site, so its own links and images need the full address
const absolute = (html: string) => html.replace(/(href|src)="\//g, `$1="${SITE_URL}/`)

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
        `    <content:encoded>${esc(absolute(p.html))}</content:encoded>`,
        "  </item>",
      ].join("\n")
    })
    .join("\n")
  const lastBuildDate = new Date(
    `${posts[0]?.date || new Date().toISOString().slice(0, 10)}T00:00:00Z`,
  ).toUTCString()
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel>\n` +
    `  <atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>\n` +
    `  <title>${esc(profile.name)}: Writing</title>\n` +
    `  <link>${SITE_URL}/writing/</link>\n` +
    `  <description>${esc(`Blog posts and case studies by ${profile.name}.`)}</description>\n` +
    `  <language>en</language>\n` +
    `  <lastBuildDate>${lastBuildDate}</lastBuildDate>\n` +
    `${items}\n` +
    `</channel></rss>\n`
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } })
}
