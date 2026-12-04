import { LayoutList, Smartphone, Lock, Terminal, Search, Layers } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

const items = [
  { icon: LayoutList, title: "Screens from your schema", text: "List, detail and edit forms generated from your endpoints and models." },
  { icon: Smartphone, title: "Installable PWA", text: "Manifest, service worker and offline shell from day one." },
  { icon: Lock, title: "Login included", text: "Bearer-token auth wired to the API you already have." },
  { icon: Search, title: "Search, sort, pages", text: "Pages and searches through your API when it declares limit/offset, page/size or a q parameter. Sorting covers the loaded page." },
  { icon: Layers, title: "Python and Node", text: "FastAPI and Express-style adapters share one UI bundle and one contract." },
  { icon: Terminal, title: "Or just a CLI", text: "veneer serve points the UI at any backend that publishes an OpenAPI file." },
]

export function Features() {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="mb-8 text-3xl font-semibold tracking-tight">What you get</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, title, text }, i) => (
          <Card key={title} className="animate-rise" style={{ animationDelay: `${i * 80}ms` }}>
            <CardHeader>
              <Icon className="mb-2 size-7 text-primary" aria-hidden="true" />
              <CardTitle>{title}</CardTitle>
              <CardDescription>{text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  )
}
