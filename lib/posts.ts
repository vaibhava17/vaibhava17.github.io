// Writing: blog posts and case studies, one Markdown file each in content/posts/<slug>.md.
// Optional <slug>.linkedin.txt next to it = the ready-to-paste LinkedIn post ("Copy for LinkedIn").
// Read at build time only (output: "export").

import fs from "node:fs"
import path from "node:path"
import { Marked, type Tokens } from "marked"

// Posts are published without review (Portfolio Keeper), so raw HTML in a post is shown as text, never run.
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const SAFE_URL = /^(https?:|mailto:|\/|#)/i

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/<[^>]+>|&[a-z#0-9]+;|['\u2019]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")

/** width/height of a local image, so the page reserves its space before it loads. */
function imageSize(href: string): string {
  const file = path.join(process.cwd(), "public", href)
  if (!href.startsWith("/") || !fs.existsSync(file)) return ""
  const buf = fs.readFileSync(file)
  let size: (string | number)[] | undefined
  if (href.endsWith(".png")) size = [buf.readUInt32BE(16), buf.readUInt32BE(20)]
  else if (href.endsWith(".svg"))
    size = buf
      .toString("utf8")
      .match(/viewBox="[\d.]+[ ,]+[\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)"/)
      ?.slice(1, 3)
  return size ? ` width="${size[0]}" height="${size[1]}"` : ""
}

const marked = new Marked({
  walkTokens(token) {
    // only http(s), mailto and site-relative links/images
    if ((token.type === "link" || token.type === "image") && !SAFE_URL.test(token.href))
      token.href = "#"
  },
  renderer: {
    html: ({ text }: { text: string }) => escapeHtml(text),
    // Anchored headings. data-md lets the Human / Machine switch keep your place (view-context.tsx).
    heading({ tokens, depth, text }) {
      const id = slugify(text)
      const inner = this.parser.parseInline(tokens)
      if (depth > 3) return `<h${depth}>${inner}</h${depth}>\n`
      return `<h${depth} id="${id}" data-md="${id}"><a class="anchor" href="#${id}">${inner}</a></h${depth}>\n`
    },
    // An image on its own, or followed by an _italic line_, is a figure with a caption.
    paragraph({ tokens }) {
      const [img, ...rest] = tokens
      const caption = rest.filter((t) => t.type !== "br" && t.raw.trim())
      if (
        img?.type === "image" &&
        (caption.length === 0 || (caption.length === 1 && caption[0].type === "em"))
      ) {
        const src = escapeHtml(img.href)
        const cap = caption.length
          ? `<figcaption>${this.parser.parseInline((caption[0] as Tokens.Em).tokens)}</figcaption>`
          : ""
        return `<figure><a href="${src}" title="Open full size"><img src="${src}" alt="${escapeHtml(img.text)}"${imageSize(img.href)} loading="lazy" decoding="async"></a>${cap}</figure>\n`
      }
      return `<p>${this.parser.parseInline(tokens)}</p>\n`
    },
  },
})

/** Wide tables and code scroll inside their own box, reachable by keyboard, instead of widening the page. */
function scrollable(html: string): string {
  let n = 0
  return html
    .replace(
      /<table>/g,
      () =>
        `<div class="table-scroll" tabindex="0" role="region" aria-label="Table ${++n}"><table>`,
    )
    .replace(/<\/table>/g, "</table></div>")
    .replace(/<th([^>]*)><\/th>/g, "<td$1></td>") // an empty corner cell is not a header
    .replace(/<pre>/g, '<pre tabindex="0">')
}

export type PostType = "blog" | "case-study"

export interface PostMeta {
  slug: string
  title: string
  date: string // YYYY-MM-DD
  type: PostType
  tags: string[]
  summary: string
  image?: string // og:image / twitter:image / BlogPosting.image, e.g. /writing/<slug>/og.png (falls back to /og.png)
  updated?: string // YYYY-MM-DD, BlogPosting.dateModified when the post was edited after publishing
}

export interface FaqItem {
  q: string
  a: string
}

export interface Post extends PostMeta {
  markdown: string // body, without front matter
  html: string
  linkedin: string // complete LinkedIn post, ready to paste ("" = generated from the summary)
  readingMinutes: number
  toc: { id: string; text: string }[] // the h2 headings
  faq: FaqItem[] // from the body's "## FAQ" section (### question, answer paragraph), for FAQPage schema
}

const DIR = path.join(process.cwd(), "content", "posts")
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

/** Minimal front matter: `key: value` lines, `tags: [a, b]`. No YAML dependency needed for this shape. */
function parse(raw: string, slug: string): { meta: PostMeta; body: string } {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/)
  if (!m) throw new Error(`content/posts/${slug}.md: missing front matter`)
  const fm: Record<string, string> = {}
  for (const line of m[1].split("\n")) {
    const kv = line.match(/^(\w+):\s*(.*)$/)
    if (kv) fm[kv[1]] = kv[2].trim().replace(/^"(.*)"$/, "$1")
  }
  for (const k of ["title", "date", "type", "summary"]) {
    if (!fm[k]) throw new Error(`content/posts/${slug}.md: front matter needs "${k}"`)
  }
  if (fm.type !== "blog" && fm.type !== "case-study") {
    throw new Error(`content/posts/${slug}.md: type must be blog or case-study`)
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fm.date))
    throw new Error(`content/posts/${slug}.md: date must be YYYY-MM-DD`)
  if (fm.updated && !/^\d{4}-\d{2}-\d{2}$/.test(fm.updated))
    throw new Error(`content/posts/${slug}.md: updated must be YYYY-MM-DD`)
  const tags = (fm.tags || "")
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)
  return {
    meta: {
      slug,
      title: fm.title,
      date: fm.date,
      type: fm.type,
      tags,
      summary: fm.summary,
      ...(fm.image && { image: fm.image }),
      ...(fm.updated && { updated: fm.updated }),
    },
    body: withFaq(m[1], m[2].trim(), slug) + "\n",
  }
}

/**
 * A post may keep its FAQ in front matter (`faq:` with `- q:` / `a:` pairs) instead of the body. It is
 * appended as a normal "## FAQ" section, so the page, the Markdown and the schema all carry it.
 */
function withFaq(fm: string, body: string, slug: string): string {
  if (!/^faq:/m.test(fm)) return body
  if (/^## FAQ\s*$/m.test(body))
    throw new Error(`content/posts/${slug}.md: FAQ is in both front matter and body, keep one`)
  const items = [...fm.matchAll(/^\s*- q:\s*(.+)\n\s+a:\s*(.+)$/gm)]
  const expected = (fm.match(/^\s*- q:/gm) || []).length
  if (!items.length || items.length !== expected)
    throw new Error(`content/posts/${slug}.md: every faq item needs one-line "- q:" and "a:"`)
  const clean = (s: string) => s.trim().replace(/^"(.*)"$/, "$1")
  return `${body}\n\n## FAQ\n\n${items.map(([, q, a]) => `### ${clean(q)}\n\n${clean(a)}`).join("\n\n")}`
}

/**
 * FAQPage data from the body's own "## FAQ" section, so the rendered section and the schema can
 * never drift apart: "### question" headings followed by the answer paragraph(s), e.g.
 *   ## FAQ
 *   ### Does X do Y?
 *   No, because ...
 */
function extractFaq(body: string): FaqItem[] {
  // Locate by level-2 heading boundaries, not a regex lookahead: with the /m flag, $ matches
  // before ANY newline, not just end of string, so a lazy match up to "\n?$" stops immediately.
  const headings = [...body.matchAll(/^## .*$/gm)]
  const idx = headings.findIndex((h) => h[0].trim() === "## FAQ")
  if (idx === -1) return []
  const start = headings[idx].index! + headings[idx][0].length
  const end = idx + 1 < headings.length ? headings[idx + 1].index! : body.length
  const section = body.slice(start, end)
  const items: FaqItem[] = []
  for (const part of section.split(/\n### /).slice(1)) {
    const nl = part.indexOf("\n")
    const q = (nl === -1 ? part : part.slice(0, nl)).trim()
    const a = (nl === -1 ? "" : part.slice(nl + 1))
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // links -> link text
      .replace(/[*_`#]/g, "") // strip emphasis/code/heading marks
      .replace(/\s*\n\s*/g, " ") // one line for schema.org Text
      .trim()
    if (q && a) items.push({ q, a })
  }
  return items
}

let cache: Post[] | null = null

/** All posts, newest first. */
export function getPosts(): Post[] {
  if (cache) return cache
  if (!fs.existsSync(DIR)) return (cache = [])
  cache = fs
    .readdirSync(DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const slug = f.slice(0, -3)
      if (!SLUG.test(slug))
        throw new Error(`content/posts/${f}: file name must be a lowercase-hyphen slug`)
      const { meta, body } = parse(fs.readFileSync(path.join(DIR, f), "utf8"), slug)
      const li = path.join(DIR, `${slug}.linkedin.txt`)
      return {
        ...meta,
        markdown: body,
        html: scrollable(marked.parse(body, { async: false }) as string),
        toc: marked
          .lexer(body)
          .flatMap((t) =>
            t.type === "heading" && t.depth === 2
              ? [{ id: slugify(t.text), text: t.text.replace(/[*_`]/g, "") }]
              : [],
          ),
        linkedin: fs.existsSync(li) ? fs.readFileSync(li, "utf8").trim() : "",
        readingMinutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)),
        faq: extractFaq(body),
      }
    })
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.slug.localeCompare(b.slug)))
  return cache
}

export function getPost(slug: string): Post | undefined {
  return getPosts().find((p) => p.slug === slug)
}

export const TYPE_LABEL: Record<PostType, string> = { blog: "Blog", "case-study": "Case study" }

export function formatDate(d: string) {
  return new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  })
}
