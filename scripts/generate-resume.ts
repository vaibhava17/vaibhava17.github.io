import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { buildResumePdf } from "../lib/resume-pdf.ts"

// Local preview only. The build generates the published PDF itself, from the same function
// (app/Vaibhav-Agarwal-Resume.pdf/route.ts).
async function main() {
  const bytes = await buildResumePdf()
  const outPath = join(process.cwd(), "resume-preview.pdf")
  writeFileSync(outPath, bytes)
  console.log(`preview written to ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
