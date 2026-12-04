import type { Dict } from "@/lib/dictionaries"

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</div>
      <pre className="overflow-x-auto font-mono text-sm leading-6"><code>{code}</code></pre>
    </div>
  )
}

export function HowItWorks({ t }: { t: Dict }) {
  const h = t.how
  return (
    <section className="reveal mx-auto max-w-5xl px-6 py-16">
      <h2 className="mb-2 text-3xl font-semibold tracking-tight">{h.title}</h2>
      <p className="mb-8 max-w-2xl text-muted-foreground">{h.lead}</p>
      <div className="grid gap-4 md:grid-cols-2">
        <Code title={h.pyTitle} code={h.pyCode} />
        <Code title={h.nodeTitle} code={h.nodeCode} />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{h.note}</p>
    </section>
  )
}
