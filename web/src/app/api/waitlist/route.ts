import { NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function POST(req: Request) {
  const body = await req.json().catch(() => null)
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : ""
  const useCase = typeof body?.use === "string" ? body.use.trim().slice(0, 300) : ""
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return NextResponse.json({ error: "Please enter a valid email.", code: "invalid_email" }, { status: 400 })
  }
  const db = getDb()
  if (!db) {
    return NextResponse.json({ error: "Waitlist is not connected yet. Nothing was saved.", code: "not_connected" }, { status: 503 })
  }
  try {
    await db.waitlist.upsert({
      where: { email },
      create: { email, useCase: useCase || null },
      update: {},
    })
    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error("waitlist insert failed", (err as Error).message)
    return NextResponse.json({ error: "Something went wrong. Please try again.", code: "server_error" }, { status: 500 })
  }
}
