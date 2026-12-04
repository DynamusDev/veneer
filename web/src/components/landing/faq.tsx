import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  { q: "Is it available today?", a: "No. Veneer is at the validation stage. The waitlist helps decide what to build first." },
  { q: "Which stacks will it support?", a: "Python with FastAPI first, because its OpenAPI output is reliable. Node comes after there is interest." },
  { q: "Is it open source?", a: "No, Veneer will be a closed-source, paid product. Pricing is not defined yet." },
  { q: "What do you do with my email?", a: "It is used only to write to you about Veneer. Nothing else." },
]

export function Faq() {
  return (
    <section className="mx-auto max-w-3xl px-6 py-16">
      <h2 className="mb-6 text-3xl font-semibold tracking-tight">Questions</h2>
      <Accordion>
        {faqs.map((f, i) => (
          <AccordionItem key={f.q} value={`q${i}`}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  )
}
