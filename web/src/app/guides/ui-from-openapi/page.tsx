import type { Metadata } from "next"
import Link from "next/link"
import { SITE_NAME, SITE_URL } from "@/lib/site"

const PATH = "/guides/ui-from-openapi"
const TITLE = "Add a web UI to a FastAPI or Node backend from OpenAPI"
const SEO_TITLE = "Web UI for FastAPI and Node backends from OpenAPI"
const DESCRIPTION =
  "Four ways to put screens on an API you already have: hand-written, low-code, OpenAPI generators or Veneer. What each needs and where it breaks."
const PUBLISHED = "2026-12-04"

export const metadata: Metadata = {
  title: SEO_TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { type: "article", title: SEO_TITLE, description: DESCRIPTION, url: PATH, publishedTime: PUBLISHED },
}

const ext = (href: string, text: string) => (
  <a href={href} rel="noopener" className="text-primary underline underline-offset-4">{text}</a>
)

const rows = [
  {
    name: "Hand-written frontend + generated client",
    youWrite: "Every screen, routing, auth handling",
    goodWhen: "The UI is the product and needs full control",
    watch: "Needs frontend skills and ongoing time. Generated clients remove only the HTTP layer.",
  },
  {
    name: "Low-code internal-tool builders",
    youWrite: "Screens, assembled in the vendor's editor",
    goodWhen: "You need an internal dashboard quickly and accept a separate platform",
    watch: "Another system to host or pay for; some plans are priced per user. Screens live outside your repo.",
  },
  {
    name: "OpenAPI-driven UI generators",
    youWrite: "Nothing, if your spec is good",
    goodWhen: "The API is already described by an OpenAPI document",
    watch: "Coverage of spec features varies by tool and version; test with your own document.",
  },
  {
    name: "Veneer (pre-release)",
    youWrite: "One line to mount it, plus a clean OpenAPI document",
    goodWhen: "You want screens served next to your API, installable as a PWA",
    watch: "Not published yet. Covers CRUD screens only (see limits below).",
  },
]

function jsonLd() {
  const url = SITE_URL ? `${SITE_URL}${PATH}` : undefined
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: TITLE,
        description: DESCRIPTION,
        datePublished: PUBLISHED,
        dateModified: PUBLISHED,
        inLanguage: "en",
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL ? `${SITE_URL}/` : undefined },
          { "@type": "ListItem", position: 2, name: TITLE, item: url },
        ],
      },
    ],
  }
}

export default function Guide() {
  const ld = JSON.stringify(jsonLd()).replace(/</g, "\\u003c")
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="mx-auto max-w-3xl px-6 py-6">
        <Link href="/" className="font-semibold tracking-wide hover:text-primary">{SITE_NAME}</Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-20">
        <article className="space-y-5 leading-7 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_li]:ml-5 [&_li]:list-disc">
          <h1 className="text-4xl font-bold tracking-tight">{TITLE}</h1>
          <p className="text-sm text-muted-foreground">Published {PUBLISHED}. Facts about other tools come from their public pages on that date; check them before deciding.</p>
          <p>
            You have a working API and no frontend capacity, and someone needs screens: to list records, fix a value, create an entry. This guide compares the four realistic ways to get there and says what each one demands from you.
          </p>

          <h2>The four approaches</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">Approach</th>
                  <th className="py-2 pr-3 font-medium">You write</th>
                  <th className="py-2 pr-3 font-medium">Good when</th>
                  <th className="py-2 font-medium">Watch out</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.name} className="border-b align-top">
                    <th scope="row" className="py-3 pr-3 font-medium">{r.name}</th>
                    <td className="py-3 pr-3">{r.youWrite}</td>
                    <td className="py-3 pr-3">{r.goodWhen}</td>
                    <td className="py-3">{r.watch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2>1. A hand-written frontend with a generated client</h2>
          <p>
            The FastAPI documentation recommends generating a typed TypeScript client from your OpenAPI document with {ext("https://fastapi.tiangolo.com/advanced/generate-clients/", "Hey API")}, and notes that FastAPI emits OpenAPI 3.1, so your generator must support that version. You still build every screen yourself. It is the right choice when the interface is what you sell.
          </p>

          <h2>2. Low-code builders</h2>
          <p>
            Tools such as Retool and Appsmith let you assemble internal screens on top of an API without a full frontend project. The trade-off is a separate platform to run or pay for, with screens that live outside your codebase.
          </p>

          <h2>3. OpenAPI-driven generators</h2>
          <p>
            These read your spec and produce the interface. {ext("https://github.com/darula-hpp/uigen", "UIGen")} describes itself as a runtime frontend for OpenAPI-described APIs; at the time we checked, its README listed OpenAPI 3.1 as planned while its documentation site described 3.1 as handled, and it carried a note that it was not production-ready. {ext("https://awesome.ecosyste.ms/projects/github.com%2Fsaltbo%2Fopenapi-rest-admin", "openapi-rest-admin")} describes itself as a single-page app that creates admin interfaces from OpenAPI or Swagger specs. Because FastAPI emits 3.1 by default, run any of them against your real document before committing.
          </p>

          <h2>4. Veneer: an adapter inside your backend</h2>
          <p>
            Veneer takes the same idea and ships it as an adapter you mount in your app, plus a CLI for any backend that publishes an OpenAPI file. It serves the screens next to your API and as an installable web app (PWA).
          </p>
          <h3 className="pt-2 text-lg font-semibold">How an OpenAPI document becomes screens</h3>
          <ul className="space-y-1.5">
            <li><code>GET /items</code> becomes a list screen with search, sorting and server-side pagination; <code>POST /items</code> becomes the create form.</li>
            <li><code>GET /items/&#123;id&#125;</code> is the detail source; <code>PUT</code> or <code>PATCH</code> becomes the edit form; <code>DELETE</code> becomes a delete action.</li>
            <li>Form fields come from the request body schema: required flags, numbers, booleans, enums, and the nullable types FastAPI produces (<code>anyOf</code> with <code>null</code>).</li>
            <li>One level of nesting works: <code>/items/&#123;id&#125;/comments</code> shows up as a &quot;comments&quot; link on each item row, with its own list and forms.</li>
            <li>Anything it cannot map is listed in the UI as an unsupported endpoint, never silently dropped.</li>
          </ul>
          <h3 className="pt-2 text-lg font-semibold">Mounting it</h3>
          <pre className="overflow-x-auto rounded-lg border bg-card p-4 font-mono text-sm leading-6"><code>{`# FastAPI
from veneer.fastapi import mount
mount(app)            # UI at /app

// Express
app.use("/app", veneer({ spec }))`}</code></pre>

          <h2>Limits today</h2>
          <ul className="space-y-1.5">
            <li>Pre-release: not published to PyPI or npm.</li>
            <li>CRUD screens only. Nesting is supported one level deep; deeper routes are reported, not rendered.</li>
            <li>JSON request bodies only; no file uploads. Bearer-token login only.</li>
            <li>Pagination follows your API when it declares <code>limit</code> with <code>offset</code> or <code>skip</code>, or <code>page</code> with a size parameter; otherwise the whole list is fetched. If the endpoint also has a <code>q</code>, <code>search</code> or <code>query</code> string parameter, search is sent to the API and works across pages; sorting only covers the loaded page.</li>
            <li>Tested most with FastAPI; the Node adapter passes its tests against shared fixtures but has less real-world use.</li>
          </ul>

          <h2>Which should you pick?</h2>
          <p>
            If the interface is your product, write it. If you need an internal dashboard with custom logic, a low-code builder is fast. If your API already has a clean OpenAPI document and you want standard screens that stay in step with it, a generator is the shortest path. Veneer is built for that last case and for teams who also want the result installable on a phone.
          </p>
          <p>
            <Link href="/#waitlist" className="text-primary underline underline-offset-4">Join the Veneer waitlist</Link> to get early access.
          </p>
        </article>
      </main>
    </div>
  )
}
