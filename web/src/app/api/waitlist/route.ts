import { NextResponse } from "next/server"

// Not connected on purpose: no storage or e-mail service has been approved yet.
// Replace the 503 below with the approved destination (e.g. a form service or database).
export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim() : ""
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 })
  }
  return NextResponse.json({ error: "Waitlist is not connected yet. Nothing was saved." }, { status: 503 })
}
