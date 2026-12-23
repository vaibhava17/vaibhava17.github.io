import { buildResumePdf } from "@/lib/resume-pdf"

// Static at build time, like the other machine endpoints: the resume can never lag behind lib/data.ts.
export const dynamic = "force-static"

export async function GET() {
  const bytes = await buildResumePdf()
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "application/pdf" } })
}
