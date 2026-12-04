import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import type { Dict } from "@/lib/dictionaries"

export function Faq({ t }: { t: Dict }) {
  return (
    <section className="reveal mx-auto max-w-3xl px-6 py-16">
      <h2 className="mb-6 text-3xl font-semibold tracking-tight">{t.faq.title}</h2>
      <Accordion>
        {t.faq.items.map((f, i) => (
          <AccordionItem key={f.q} value={`q${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
