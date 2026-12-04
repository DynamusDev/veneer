"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Dict } from "@/lib/dictionaries"

export function Waitlist({ t }: { t: Dict }) {
  const w = t.waitlist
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
        toast.success(w.ok)
        form.reset()
      } else {
        const code = data.code as keyof typeof w.errors | undefined
        toast.error((code && w.errors[code]) || w.errors.server_error)
      }
    } catch {
      toast.error(w.errors.network)
    } finally {
      setPending(false)
    }
  }

  return (
    <section id="waitlist" className="reveal mx-auto max-w-5xl scroll-mt-8 px-6 py-16">
      <h2 className="text-3xl font-semibold tracking-tight">{w.title}</h2>
      <p className="mt-3 max-w-xl text-muted-foreground">{w.lead}</p>
      <form onSubmit={onSubmit} className="mt-6 flex max-w-2xl flex-col gap-3 sm:flex-row">
        <Input type="email" name="email" required placeholder={w.emailPlaceholder} aria-label={w.emailAria} className="h-10" />
        <Input type="text" name="use" maxLength={300} placeholder={w.usePlaceholder} aria-label={w.useAria} className="h-10" />
        <Button type="submit" size="lg" disabled={pending} className="h-10 px-5">{pending ? w.sending : w.join}</Button>
      </form>
    </section>
  )
}
