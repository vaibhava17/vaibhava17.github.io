// Writing: blog posts and case studies, one Markdown file each in content/posts/<slug>.md.
// Optional <slug>.linkedin.txt next to it = the ready-to-paste LinkedIn post ("Copy for LinkedIn").
// Read at build time only (output: "export").

import fs from "node:fs"
import path from "node:path"
import { Marked } from "marked"

// Posts are published without review (Portfolio Keeper), so raw HTML in a post is shown as text, never run.
const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
const SAFE_URL = /^(https?:|mailto:|\/|#)/i
const marked = new Marked({
  walkTokens(token) {
    // only http(s), mailto and site-relative links/images
    if ((token.type === "link" || token.type === "image") && !SAFE_URL.test(token.href))
      token.href = "#"
  },
  renderer: { html: ({ text }: { text: string }) => escapeHtml(text) },
})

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
    body: m[2].trim() + "\n",
  }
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
        html: marked.parse(body, { async: false }) as string,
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
