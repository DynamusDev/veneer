import { NextResponse } from "next/server"
import { getPool } from "@/lib/db"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim() : ""
  const use = typeof body?.use === "string" ? body.use.trim().slice(0, 300) : ""
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 })
  }
  const pool = getPool()
  if (!pool) {
    return NextResponse.json({ error: "Waitlist is not connected yet. Nothing was saved." }, { status: 503 })
  }
  try {
    await pool.query(
      "insert into waitlist (email, use_case) values ($1, $2) on conflict (lower(email)) do nothing",
      [email, use || null],
    )
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("waitlist insert failed", (err as Error).message)
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
