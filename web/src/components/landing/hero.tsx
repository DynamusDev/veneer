import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import type { Dict } from "@/lib/dictionaries"

export function Hero({ t }: { t: Dict }) {
  const h = t.hero
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-10 px-6 pt-10 pb-20 md:grid-cols-[1.1fr_1fr]">
      <div className="animate-rise">
        <Badge variant="outline" className="mb-5">{h.badge}</Badge>
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">
          {h.h1a}<span className="text-primary">{h.h1b}</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">{h.lead}</p>
        <a href="#waitlist" className={buttonVariants({ size: "lg", className: "mt-8 h-11 px-5 text-base" })}>{h.cta}</a>
      </div>
      <div className="animate-rise rounded-2xl border bg-card p-5 font-mono text-sm leading-7 shadow-2xl shadow-black/40 [animation-delay:150ms]" aria-label={h.termAria}>
        <div className="mb-3 flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-border" /><i className="size-2.5 rounded-full bg-border" /><i className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="text-muted-foreground">{h.termComment}</div>
        <div><span className="text-primary">$</span> veneer serve ./openapi.json \</div>
        <div className="pl-4">--api-url http://localhost:8000</div>
        <div className="text-muted-foreground">read 1 resource(s), 0 unsupported endpoint(s)</div>
        <div className="text-muted-foreground">UI: http://127.0.0.1:8800/app/</div>
        <div><span className="text-primary">$</span> <span className="animate-blink inline-block h-4 w-2 translate-y-0.5 bg-primary" /></div>
      </div>
    </section>
  )
}
