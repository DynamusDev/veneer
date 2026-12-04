const py = `from veneer.fastapi import mount

mount(app)   # UI at /app`
const node = `import { veneer } from "veneer"

app.use("/app", veneer({ spec }))`

function Code({ title, code }: { title: string; code: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className="mb-2 text-xs font-medium tracking-wide text-muted-foreground uppercase">{title}</div>
      <pre className="overflow-x-auto font-mono text-sm leading-6"><code>{code}</code></pre>
    </div>
  )
}

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="mb-2 text-3xl font-semibold tracking-tight">How it works</h2>
      <p className="mb-8 max-w-2xl text-muted-foreground">
        Veneer reads your OpenAPI document, works out the resources (list, detail, create, update, delete) and serves a ready UI next to your API. Your contract stays the single source of truth.
      </p>
      <div className="grid gap-4 md:grid-cols-2">
        <Code title="Python / FastAPI" code={py} />
        <Code title="Node / Express" code={node} />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Snippets show the intended API of the pre-release adapters; neither package is published yet.</p>
    </section>
  )
}
