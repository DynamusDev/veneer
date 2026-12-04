"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Waitlist() {
  const [pending, setPending] = useState(false)

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    setPending(true)
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      const data = await res.json().catch(() => ({}))
      if (res.ok) {
        toast.success("You are on the list. Thank you!")
        form.reset()
      } else {
        toast.error(data.error ?? "Something went wrong. Please try again.")
      }
    } catch {
      toast.error("Network error. Please try again.")
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="waitlist" className="mx-auto max-w-5xl scroll-mt-8 px-6 py-16">
      <h2 className="text-3xl font-semibold tracking-tight">Early access</h2>
      <p className="mt-3 max-w-xl text-muted-foreground">
        Tell us your email and what you would build first. We only use it to write to you about Veneer.
      </p>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <Input type="email" name="email" required placeholder="you@company.com" aria-label="Email" className="h-10" />
        <Input type="text" name="use" maxLength={300} placeholder="What backend do you need a UI for?" aria-label="Use case" className="h-10" />
        <Button type="submit" size="lg" disabled={pending} className="h-10 px-5">{pending ? "Sending…" : "Join"}</Button>
      </form>
    </section>
  )
}
