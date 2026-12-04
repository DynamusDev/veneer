import { DESCRIPTION, SITE_NAME, SITE_URL } from "./site"

export const faqs = [
  { q: "Is it available today?", a: "Not yet. Veneer works end to end in our tests, but it is not published and there is no installer for the public. The waitlist decides who gets early access and what we polish first." },
  { q: "Which stacks work?", a: "Python with FastAPI is the most tested path. A Node adapter (Express-style middleware) exists and passes its tests, with less real-world mileage. Fastify, Koa and others are not verified." },
  { q: "What does the UI cover?", a: "Login with a bearer token, list (search, sort, pages), create, edit and delete, built from your OpenAPI schemas. Endpoints it cannot map to a screen are listed, never hidden." },
  { q: "Is it open source?", a: "No, Veneer will be a closed-source, paid product. Pricing is not defined yet." },
  { q: "What do you do with my email?", a: "It is used only to write to you about Veneer. Nothing else." },
]

/** Structured data. Only facts that are on the page; no price, rating or availability is claimed. */
export function jsonLd() {
  const url = SITE_URL || undefined
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, name: SITE_NAME, url, inLanguage: "en" },
      {
        "@type": "SoftwareApplication",
        "@id": `${SITE_URL}/#software`,
        name: SITE_NAME,
        description: DESCRIPTION,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        url,
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  }
}

/** JSON for a <script type="application/ld+json">; "<" is escaped so content can never close the tag. */
export const jsonLdString = () => JSON.stringify(jsonLd()).replace(/</g, "\\u003c")
