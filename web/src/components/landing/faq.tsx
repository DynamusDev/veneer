import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"

const faqs = [
  { q: "Is it available today?", a: "Not yet. Veneer works end to end in our tests, but it is not published and there is no installer for the public. The waitlist decides who gets early access and what we polish first." },
  { q: "Which stacks work?", a: "Python with FastAPI is the most tested path. A Node adapter (Express-style middleware) exists and passes its tests, with less real-world mileage. Fastify, Koa and others are not verified." },
  { q: "What does the UI cover?", a: "Login with a bearer token, list (search, sort, pages), create, edit and delete, built from your OpenAPI schemas. Endpoints it cannot map to a screen are listed, never hidden." },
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
