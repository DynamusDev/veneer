import type { Metadata } from "next"
import { Logo } from "@/components/landing/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

export const metadata: Metadata = {
  title: "Veneer design system",
  robots: { index: false, follow: false },
}

const colors = [
  { token: "background", cls: "bg-background" },
  { token: "card", cls: "bg-card" },
  { token: "muted", cls: "bg-muted" },
  { token: "secondary", cls: "bg-secondary" },
  { token: "accent", cls: "bg-accent" },
  { token: "primary", cls: "bg-primary" },
  { token: "destructive", cls: "bg-destructive" },
  { token: "border", cls: "bg-border" },
]

const type = [
  { name: "Display", cls: "text-6xl font-bold tracking-tight", sample: "Get the app." },
  { name: "Heading 1", cls: "text-3xl font-semibold tracking-tight", sample: "What you get" },
  { name: "Body large", cls: "text-lg text-muted-foreground", sample: "Reads your OpenAPI document." },
  { name: "Body", cls: "text-base", sample: "Lists, forms and login." },
  { name: "Mono", cls: "font-mono text-sm", sample: "$ veneer serve" },
]

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="py-10">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      {note && <p className="mt-1 mb-6 text-sm text-muted-foreground">{note}</p>}
      {!note && <div className="mb-6" />}
      {children}
    </section>
  )
}

export default function DesignSystem() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <header className="flex items-center gap-3">
        <Logo className="size-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Veneer design system</h1>
          <p className="text-sm text-muted-foreground">Dark green theme. Tokens live in <code className="font-mono">src/app/globals.css</code>; components in <code className="font-mono">src/components/ui</code> (shadcn/ui, base-nova).</p>
        </div>
      </header>

      <Section title="Colour tokens" note="Use semantic tokens (bg-primary, text-muted-foreground), never raw colours.">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {colors.map((c) => (
            <div key={c.token} className="overflow-hidden rounded-lg border">
              <div className={`h-16 ${c.cls}`} />
              <div className="p-2 font-mono text-xs">{c.token}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Typography" note="Geist Sans for text, Geist Mono for code and terminal.">
        <div className="space-y-5">
          {type.map((t) => (
            <div key={t.name} className="grid items-baseline gap-2 sm:grid-cols-[140px_1fr]">
              <span className="font-mono text-xs text-muted-foreground">{t.name}</span>
              <span className={t.cls}>{t.sample}</span>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Button" note="One primary action per view.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Default</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="destructive">Destructive</Button>
          <Button variant="link">Link</Button>
          <Button disabled>Disabled</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
        </div>
      </Section>

      <Section title="Input">
        <div className="grid max-w-xl gap-3">
          <Input placeholder="you@company.com" aria-label="Email example" />
          <Input placeholder="Disabled" disabled aria-label="Disabled example" />
          <Input placeholder="Invalid" aria-invalid aria-label="Invalid example" />
        </div>
      </Section>

      <Section title="Badge">
        <div className="flex flex-wrap gap-3">
          <Badge>Default</Badge>
          <Badge variant="secondary">Secondary</Badge>
          <Badge variant="outline">Outline</Badge>
          <Badge variant="destructive">Destructive</Badge>
        </div>
      </Section>

      <Section title="Card">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Card title</CardTitle>
              <CardDescription>Supporting text in muted foreground.</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </Section>

      <Section title="Accordion">
        <Accordion className="max-w-xl">
          <AccordionItem value="a">
            <AccordionTrigger>First item</AccordionTrigger>
            <AccordionContent>Content for the first item.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="b">
            <AccordionTrigger>Second item</AccordionTrigger>
            <AccordionContent>Content for the second item.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </Section>

      <Section title="Rules" note="Kept short on purpose.">
        <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Dark only. Icons are inline SVG (lucide), never emoji.</li>
          <li>Motion is subtle and respects prefers-reduced-motion.</li>
          <li>Add new components with <code className="font-mono">npx shadcn add</code>, then list them here.</li>
        </ul>
      </Section>
    </main>
  )
}
