// Checks the built site in out/ for the mistakes a build does not catch. Run after `npm run build`:
//   npm run check
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs"
import { join } from "node:path"

const OUT = join(process.cwd(), "out")
const SITE = "https://heyvaibhav.dev"
const errors = []
const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? walk(p) : [p]
  })
const exists = (path) => {
  const p = join(OUT, decodeURIComponent(path))
  return existsSync(p) && (statSync(p).isFile() || existsSync(join(p, "index.html")))
}

const pages = walk(OUT).filter((f) => f.endsWith(".html"))
for (const file of pages) {
  const name = file.slice(OUT.length)
  const html = readFileSync(file, "utf8")
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "")
  const ids = new Set([...body.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]))
  const fail = (msg) => errors.push(`${name}: ${msg}`)

  const h1 = (body.match(/<h1[\s>]/g) || []).length
  if (h1 !== 1) fail(`${h1} h1 elements, expected 1`)
  for (const [img] of body.matchAll(/<img[^>]*>/g)) if (!/ alt="/.test(img)) fail(`no alt: ${img}`)

  for (const [, raw] of html.matchAll(
    /(?:href|src|content)="((?:\/|#|https:\/\/heyvaibhav\.dev)[^"]*)"/g,
  )) {
    const [path, hash] = raw.replace(SITE, "").split("#")
    const clean = path.split("?")[0]
    if (clean && !exists(clean)) fail(`broken link ${raw}`)
    if (hash && !clean && !ids.has(hash)) fail(`no element for #${hash}`)
  }
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  )) {
    try {
      JSON.parse(json)
    } catch {
      fail("invalid JSON-LD")
    }
  }
}

// Links inside the machine-readable files
for (const f of ["index.md", "llms.txt", "sitemap.xml", "rss.xml", "llms-full.txt"]) {
  const text = readFileSync(join(OUT, f), "utf8")
  for (const [url] of text.matchAll(/https:\/\/heyvaibhav\.dev[^\s)"'<>&`#?|]*/g))
    if (!exists(url.slice(SITE.length) || "/")) errors.push(`/${f}: broken link ${url}`)
}

if (errors.length) {
  console.error([...new Set(errors)].join("\n"))
  process.exit(1)
}
console.log(`ok: ${pages.length} pages, links, headings, alt text and structured data`)
