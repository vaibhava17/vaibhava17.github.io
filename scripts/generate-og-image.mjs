// Generates a 1200x630 og:image/twitter:image PNG for a post, in the site's own look
// (dark background, amber accent), from its title + a one-line tag. Not part of the
// build: run it once per post, then commit the PNG under public/writing/<slug>/og.png
// and set `image: /writing/<slug>/og.png` in the post's front matter.
//
// Usage: node scripts/generate-og-image.mjs <slug> "<title>" "<one line>"
import { writeFileSync, mkdirSync } from "node:fs"
import { join, dirname } from "node:path"
import React from "react"
import { ImageResponse } from "next/og.js"

const [slug, title, line] = process.argv.slice(2)
if (!slug || !title) {
  console.error('usage: node scripts/generate-og-image.mjs <slug> "<title>" "<one line>"')
  process.exit(1)
}

async function main() {
  const out = join(process.cwd(), "public", "writing", slug, "og.png")
  const el = React.createElement(
    "div",
    {
      style: {
        width: "1200px",
        height: "630px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        backgroundColor: "#10141F",
        fontFamily: "sans-serif",
      },
    },
    React.createElement(
      "div",
      { style: { display: "flex", alignItems: "center", gap: "16px" } },
      React.createElement("div", {
        style: { width: "48px", height: "48px", borderRadius: "11px", backgroundColor: "#10141F", border: "3px solid #E8A33D" },
      }),
      React.createElement(
        "div",
        { style: { color: "#9CA3AF", fontSize: "28px", letterSpacing: "0.02em" } },
        "heyvaibhav.dev / writing",
      ),
    ),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column", gap: "20px" } },
      React.createElement(
        "div",
        { style: { width: "72px", height: "6px", backgroundColor: "#E8A33D", borderRadius: "3px" } },
      ),
      React.createElement(
        "div",
        {
          style: {
            display: "flex",
            color: "#F2EFE6",
            fontSize: title.length > 60 ? "52px" : "64px",
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: "-0.01em",
          },
        },
        title,
      ),
      line &&
        React.createElement(
          "div",
          { style: { display: "flex", color: "#9CA3AF", fontSize: "30px" } },
          line,
        ),
    ),
    React.createElement(
      "div",
      { style: { display: "flex", color: "#9CA3AF", fontSize: "26px" } },
      "Vaibhav Agarwal",
    ),
  )

  const response = new ImageResponse(el, { width: 1200, height: 630 })
  const buf = Buffer.from(await response.arrayBuffer())
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, buf)
  console.log(`wrote ${out}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
