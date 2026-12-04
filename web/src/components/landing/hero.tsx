import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export function Hero() {
  return (
    <section className="mx-auto grid max-w-5xl items-center gap-10 px-6 pt-10 pb-20 md:grid-cols-[1.1fr_1fr]">
      <div className="animate-rise">
        <Badge variant="outline" className="mb-5">Early stage · Python / FastAPI first</Badge>
        <h1 className="text-4xl leading-[1.05] font-bold tracking-tight sm:text-6xl">
          Your backend already has a contract. <span className="text-primary">Get the app.</span>
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">
          Veneer reads your API&apos;s OpenAPI document and serves an installable web app (PWA) with lists, forms and login. No frontend team required.
        </p>
        <a href="#waitlist" className={buttonVariants({ size: "lg", className: "mt-8 h-11 px-5 text-base" })}>Get early access</a>
      </div>
      <div className="animate-rise rounded-2xl border bg-card p-5 font-mono text-sm leading-7 shadow-2xl shadow-black/40 [animation-delay:150ms]" aria-label="Illustrative example">
        <div className="mb-3 flex gap-1.5" aria-hidden="true">
          <i className="size-2.5 rounded-full bg-border" /><i className="size-2.5 rounded-full bg-border" /><i className="size-2.5 rounded-full bg-border" />
        </div>
        <div className="text-muted-foreground"># in your FastAPI repo (illustrative)</div>
        <div><span className="text-primary">$</span> pip install veneer</div>
        <div><span className="text-primary">$</span> veneer serve</div>
        <div className="text-muted-foreground">✓ read /openapi.json</div>
        <div className="text-muted-foreground">✓ app ready at /app</div>
        <div><span className="text-primary">$</span> <span className="animate-blink inline-block h-4 w-2 translate-y-0.5 bg-primary" /></div>
      </div>
    </section>
  )
}
