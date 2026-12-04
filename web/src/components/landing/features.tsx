import { LayoutList, Smartphone, Lock, Terminal, Search, Layers, Palette, ShieldCheck, Info, type LucideIcon } from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import type { Dict } from "@/lib/dictionaries"

const icons: Record<string, LucideIcon> = { layout: LayoutList, phone: Smartphone, lock: Lock, search: Search, layers: Layers, terminal: Terminal, palette: Palette, shield: ShieldCheck, info: Info }

export function Features({ t }: { t: Dict }) {
  return (
    <section className="mx-auto max-w-5xl px-6 py-16">
      <h2 className="mb-8 text-3xl font-semibold tracking-tight">{t.features.title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {t.features.items.map(({ key, title, text }) => {
          const Icon = icons[key]
          return (
            <Card key={key} className="reveal transition-[box-shadow,background-color] duration-150 hover:bg-muted/40 hover:ring-primary/40">
              <CardHeader>
                <Icon className="mb-2 size-7 text-primary" aria-hidden="true" />
                <CardTitle>{title}</CardTitle>
                <CardDescription>{text}</CardDescription>
              </CardHeader>
            </Card>
          )
        })}
      </div>
    </section>
  )
}
