import type { Metadata } from "next"
import Link from "next/link"
import type { ReactNode } from "react"
import { alternatesFor, robotsFor } from "./seo"
import { HTML_LANG, OG_LOCALE, otherLocale, paths, type Locale } from "./i18n"
import { SITE_NAME, SITE_URL } from "./site"

const PUBLISHED = "2026-12-04"

const ext = (href: string, text: string) => (
  <a href={href} rel="noopener" className="text-primary underline underline-offset-4">{text}</a>
)

interface Row { name: string; youWrite: string; goodWhen: string; watch: string }

interface Guide {
  title: string
  seoTitle: string
  description: string
  published: string
  intro: string
  tableHead: [string, string, string, string]
  rows: Row[]
  approachesTitle: string
  s1: { title: string; body: ReactNode }
  s2: { title: string; body: ReactNode }
  s3: { title: string; body: ReactNode }
  s4: { title: string; body: ReactNode; howTitle: string; how: ReactNode[]; mountTitle: string; mountNote: string }
  limitsTitle: string
  limits: ReactNode[]
  pickTitle: string
  pick: string
  cta: string
  ctaLink: string
  switchLabel: string
  switchAria: string
}

const code = (s: string) => <code>{s}</code>

const en: Guide = {
  title: "Add a web UI to a FastAPI or Node backend from OpenAPI",
  seoTitle: "Web UI for FastAPI and Node backends from OpenAPI",
  description:
    "Four ways to put screens on an API you already have: hand-written, low-code, OpenAPI generators or Veneer. What each needs and where it breaks.",
  published: `Published ${PUBLISHED}. Facts about other tools come from their public pages on that date; check them before deciding.`,
  intro:
    "You have a working API and no frontend capacity, and someone needs screens: to list records, fix a value, create an entry. This guide compares the four realistic ways to get there and says what each one demands from you.",
  tableHead: ["Approach", "You write", "Good when", "Watch out"],
  rows: [
    { name: "Hand-written frontend + generated client", youWrite: "Every screen, routing, auth handling", goodWhen: "The UI is the product and needs full control", watch: "Needs frontend skills and ongoing time. Generated clients remove only the HTTP layer." },
    { name: "Low-code internal-tool builders", youWrite: "Screens, assembled in the vendor's editor", goodWhen: "You need an internal dashboard quickly and accept a separate platform", watch: "Another system to host or pay for; some plans are priced per user. Screens live outside your repo." },
    { name: "OpenAPI-driven UI generators", youWrite: "Nothing, if your spec is good", goodWhen: "The API is already described by an OpenAPI document", watch: "Coverage of spec features varies by tool and version; test with your own document." },
    { name: "Veneer (pre-release)", youWrite: "One line to mount it, plus a clean OpenAPI document", goodWhen: "You want screens served next to your API, installable as a PWA", watch: "Alpha on PyPI and npm (evaluation licence, no production use). Covers CRUD screens only (see limits below)." },
  ],
  approachesTitle: "The four approaches",
  s1: {
    title: "1. A hand-written frontend with a generated client",
    body: <>The FastAPI documentation recommends generating a typed TypeScript client from your OpenAPI document with {ext("https://fastapi.tiangolo.com/advanced/generate-clients/", "Hey API")}, and notes that FastAPI emits OpenAPI 3.1, so your generator must support that version. You still build every screen yourself. It is the right choice when the interface is what you sell.</>,
  },
  s2: {
    title: "2. Low-code builders",
    body: <>Tools such as Retool and Appsmith let you assemble internal screens on top of an API without a full frontend project. The trade-off is a separate platform to run or pay for, with screens that live outside your codebase.</>,
  },
  s3: {
    title: "3. OpenAPI-driven generators",
    body: <>These read your spec and produce the interface. {ext("https://github.com/darula-hpp/uigen", "UIGen")} describes itself as a runtime frontend for OpenAPI-described APIs; at the time we checked, its README listed OpenAPI 3.1 as planned while its documentation site described 3.1 as handled, and it carried a note that it was not production-ready. {ext("https://awesome.ecosyste.ms/projects/github.com%2Fsaltbo%2Fopenapi-rest-admin", "openapi-rest-admin")} describes itself as a single-page app that creates admin interfaces from OpenAPI or Swagger specs. Because FastAPI emits 3.1 by default, run any of them against your real document before committing.</>,
  },
  s4: {
    title: "4. Veneer: an adapter inside your backend",
    body: <>Veneer takes the same idea and ships it as an adapter you mount in your app, plus a CLI for any backend that publishes an OpenAPI file. It serves the screens next to your API and as an installable web app (PWA).</>,
    howTitle: "How an OpenAPI document becomes screens",
    how: [
      <>{code("GET /items")} becomes a list screen with search, sorting and server-side pagination; {code("POST /items")} becomes the create form.</>,
      <>{code("GET /items/{id}")} is the detail source; {code("PUT")} or {code("PATCH")} becomes the edit form; {code("DELETE")} becomes a delete action.</>,
      <>Form fields come from the request body schema: required flags, numbers, booleans, enums, and the nullable types FastAPI produces ({code("anyOf")} with {code("null")}).</>,
      <>One level of nesting works: {code("/items/{id}/comments")} shows up as a &quot;comments&quot; link on each item row, with its own list and forms.</>,
      <>Anything it cannot map is listed in the UI as an unsupported endpoint, never silently dropped.</>,
    ],
    mountTitle: "Mounting it",
    mountNote: "",
  },
  limitsTitle: "Limits today",
  limits: [
    <>Pre-release alpha on PyPI and npm (veneerkit), under an evaluation licence: no production use.</>,
    <>CRUD screens only. Nesting is supported one level deep; deeper routes are reported, not rendered.</>,
    <>JSON request bodies only; no file uploads. Login is a bearer token or a hand-off to your own sign-in page; there is no built-in SSO provider, per-user roles or audit log, and hiding screens is not authorization. The generated interface speaks English and Brazilian Portuguese (browser language, switch in the header); labels come from your API as they are, so field names are not translated.</>,
    <>Pagination follows your API when it declares {code("limit")} with {code("offset")} or {code("skip")}, or {code("page")} with a size parameter; otherwise the whole list is fetched. If the endpoint also has a {code("q")}, {code("search")} or {code("query")} string parameter, search is sent to the API and works across pages; sorting only covers the loaded page.</>,
    <>Tested most with FastAPI; the Node adapter passes its tests against shared fixtures but has less real-world use.</>,
  ],
  pickTitle: "Which should you pick?",
  pick: "If the interface is your product, write it. If you need an internal dashboard with custom logic, a low-code builder is fast. If your API already has a clean OpenAPI document and you want standard screens that stay in step with it, a generator is the shortest path. Veneer is built for that last case and for teams who also want the result installable on a phone.",
  cta: "to get early access.",
  ctaLink: "Join the Veneer waitlist",
  switchLabel: "Português",
  switchAria: "Ler este guia em português",
}

const pt: Guide = {
  title: "Adicione uma interface web a um backend FastAPI ou Node a partir do OpenAPI",
  seoTitle: "Interface web para backends FastAPI e Node a partir do OpenAPI",
  description:
    "Quatro formas de colocar telas em uma API que você já tem: escrita à mão, low-code, geradores OpenAPI ou Veneer. O que cada uma exige e onde ela falha.",
  published: `Publicado em ${PUBLISHED}. Os fatos sobre outras ferramentas vêm das páginas públicas delas nessa data; confira antes de decidir.`,
  intro:
    "Você tem uma API funcionando e nenhuma capacidade de frontend, e alguém precisa de telas: para listar registros, corrigir um valor, criar um cadastro. Este guia compara as quatro formas realistas de chegar lá e diz o que cada uma exige de você.",
  tableHead: ["Abordagem", "Você escreve", "Boa quando", "Atenção"],
  rows: [
    { name: "Frontend escrito à mão + cliente gerado", youWrite: "Todas as telas, rotas e o tratamento de autenticação", goodWhen: "A interface é o produto e precisa de controle total", watch: "Exige habilidade de frontend e tempo contínuo. Clientes gerados removem só a camada HTTP." },
    { name: "Construtores low-code de ferramentas internas", youWrite: "Telas, montadas no editor do fornecedor", goodWhen: "Você precisa de um painel interno rápido e aceita uma plataforma separada", watch: "Outro sistema para hospedar ou pagar; alguns planos cobram por usuário. As telas ficam fora do seu repositório." },
    { name: "Geradores de interface a partir do OpenAPI", youWrite: "Nada, se o seu spec estiver bom", goodWhen: "A API já é descrita por um documento OpenAPI", watch: "A cobertura dos recursos do spec varia por ferramenta e versão; teste com o seu próprio documento." },
    { name: "Veneer (pré-lançamento)", youWrite: "Uma linha para montar, mais um documento OpenAPI limpo", goodWhen: "Você quer telas servidas ao lado da sua API, instaláveis como PWA", watch: "Alfa no PyPI e no npm (licença de avaliação, sem uso em produção). Cobre só telas de CRUD (veja os limites abaixo)." },
  ],
  approachesTitle: "As quatro abordagens",
  s1: {
    title: "1. Um frontend escrito à mão com um cliente gerado",
    body: <>A documentação do FastAPI recomenda gerar um cliente TypeScript tipado a partir do seu documento OpenAPI com o {ext("https://fastapi.tiangolo.com/advanced/generate-clients/", "Hey API")}, e observa que o FastAPI emite OpenAPI 3.1, então o seu gerador precisa suportar essa versão. Você ainda constrói todas as telas. É a escolha certa quando a interface é o que você vende.</>,
  },
  s2: {
    title: "2. Construtores low-code",
    body: <>Ferramentas como Retool e Appsmith permitem montar telas internas sobre uma API sem um projeto de frontend completo. O custo é uma plataforma separada para operar ou pagar, com telas que ficam fora do seu código.</>,
  },
  s3: {
    title: "3. Geradores a partir do OpenAPI",
    body: <>Eles leem o seu spec e produzem a interface. O {ext("https://github.com/darula-hpp/uigen", "UIGen")} se descreve como um frontend de runtime para APIs descritas em OpenAPI; quando conferimos, o README listava o OpenAPI 3.1 como planejado, enquanto o site de documentação descrevia o 3.1 como suportado, e havia um aviso de que ainda não estava pronto para produção. O {ext("https://awesome.ecosyste.ms/projects/github.com%2Fsaltbo%2Fopenapi-rest-admin", "openapi-rest-admin")} se descreve como uma aplicação de página única que cria interfaces administrativas a partir de specs OpenAPI ou Swagger. Como o FastAPI emite 3.1 por padrão, rode qualquer um deles contra o seu documento real antes de se comprometer.</>,
  },
  s4: {
    title: "4. Veneer: um adaptador dentro do seu backend",
    body: <>O Veneer pega a mesma ideia e a entrega como um adaptador que você monta na sua aplicação, mais um CLI para qualquer backend que publique um arquivo OpenAPI. Ele serve as telas ao lado da sua API e como um app web instalável (PWA).</>,
    howTitle: "Como um documento OpenAPI vira telas",
    how: [
      <>{code("GET /items")} vira uma tela de listagem com busca, ordenação e paginação no servidor; {code("POST /items")} vira o formulário de criação.</>,
      <>{code("GET /items/{id}")} é a fonte do detalhe; {code("PUT")} ou {code("PATCH")} vira o formulário de edição; {code("DELETE")} vira uma ação de exclusão.</>,
      <>Os campos do formulário vêm do schema do corpo da requisição: obrigatoriedade, números, booleanos, enums e os tipos anuláveis que o FastAPI produz ({code("anyOf")} com {code("null")}).</>,
      <>Um nível de aninhamento funciona: {code("/items/{id}/comments")} aparece como um link &quot;comments&quot; em cada linha de item, com listagem e formulários próprios.</>,
      <>Tudo que ele não consegue mapear aparece na interface como endpoint não suportado, nunca é descartado em silêncio.</>,
    ],
    mountTitle: "Montando",
    mountNote: "",
  },
  limitsTitle: "Limites hoje",
  limits: [
    <>Alfa de pré-lançamento no PyPI e no npm (veneerkit), com licença de avaliação: sem uso em produção.</>,
    <>Só telas de CRUD. O aninhamento é suportado em um nível; rotas mais profundas são reportadas, não renderizadas.</>,
    <>Só corpos de requisição JSON; sem upload de arquivos. O login é um bearer token ou um repasse para a sua própria página de entrada; não há provedor de SSO embutido, papéis por usuário nem trilha de auditoria, e esconder telas não é autorização. A interface gerada fala inglês e português do Brasil (idioma do navegador, com troca no cabeçalho); os nomes vêm da sua API como estão, então os nomes dos campos não são traduzidos.</>,
    <>A paginação segue a sua API quando ela declara {code("limit")} com {code("offset")} ou {code("skip")}, ou {code("page")} com um parâmetro de tamanho; caso contrário, a lista inteira é buscada. Se o endpoint também tiver um parâmetro de texto {code("q")}, {code("search")} ou {code("query")}, a busca é enviada à API e funciona entre páginas; a ordenação só cobre a página carregada.</>,
    <>Mais testado com FastAPI; o adaptador Node passa nos testes contra as fixtures compartilhadas, mas tem menos uso no mundo real.</>,
  ],
  pickTitle: "Qual escolher?",
  pick: "Se a interface é o seu produto, escreva-a. Se você precisa de um painel interno com lógica própria, um construtor low-code é rápido. Se a sua API já tem um documento OpenAPI limpo e você quer telas padrão que acompanhem esse documento, um gerador é o caminho mais curto. O Veneer foi feito para esse último caso e para times que também querem o resultado instalável no celular.",
  cta: "para ter acesso antecipado.",
  ctaLink: "Entre na lista de espera do Veneer",
  switchLabel: "English",
  switchAria: "Read this guide in English",
}

const guides: Record<Locale, Guide> = { en, pt }
const MOUNT_CODE = `# FastAPI
from veneer.fastapi import mount
mount(app)            # UI at /app

// Express
app.use("/app", veneer({ spec }))`

export function guideMetadata(locale: Locale): Metadata {
  const g = guides[locale]
  const url = paths.guide[locale]
  return {
    title: g.seoTitle,
    description: g.description,
    alternates: alternatesFor("guide", locale),
    robots: robotsFor(),
    openGraph: { type: "article", title: g.seoTitle, description: g.description, url, publishedTime: PUBLISHED, locale: OG_LOCALE[locale] },
  }
}

function jsonLd(locale: Locale) {
  const g = guides[locale]
  const url = SITE_URL ? `${SITE_URL}${paths.guide[locale]}` : undefined
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: g.title,
        description: g.description,
        datePublished: PUBLISHED,
        dateModified: PUBLISHED,
        inLanguage: HTML_LANG[locale],
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: SITE_NAME, item: SITE_URL ? `${SITE_URL}${paths.home[locale]}` : undefined },
          { "@type": "ListItem", position: 2, name: g.title, item: url },
        ],
      },
    ],
  }
}

export function GuidePage({ locale }: { locale: Locale }) {
  const g = guides[locale]
  const other = otherLocale(locale)
  const ld = JSON.stringify(jsonLd(locale)).replace(/</g, "\\u003c")
  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <header className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
        <Link href={paths.home[locale]} className="font-semibold tracking-wide hover:text-primary">{SITE_NAME}</Link>
        <Link
          href={paths.guide[other]}
          hrefLang={HTML_LANG[other]}
          lang={HTML_LANG[other]}
          aria-label={g.switchAria}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {g.switchLabel}
        </Link>
      </header>
      <main className="mx-auto max-w-3xl px-6 pb-20">
        <article className="space-y-5 leading-7 [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:tracking-tight [&_code]:rounded [&_code]:bg-muted [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-sm [&_li]:ml-5 [&_li]:list-disc">
          <h1 className="text-4xl font-bold tracking-tight">{g.title}</h1>
          <p className="text-sm text-muted-foreground">{g.published}</p>
          <p>{g.intro}</p>

          <h2>{g.approachesTitle}</h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th className="py-2 pr-3 font-medium">{g.tableHead[0]}</th>
                  <th className="py-2 pr-3 font-medium">{g.tableHead[1]}</th>
                  <th className="py-2 pr-3 font-medium">{g.tableHead[2]}</th>
                  <th className="py-2 font-medium">{g.tableHead[3]}</th>
                </tr>
              </thead>
              <tbody>
                {g.rows.map((r) => (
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

          <h2>{g.s1.title}</h2>
          <p>{g.s1.body}</p>
          <h2>{g.s2.title}</h2>
          <p>{g.s2.body}</p>
          <h2>{g.s3.title}</h2>
          <p>{g.s3.body}</p>
          <h2>{g.s4.title}</h2>
          <p>{g.s4.body}</p>
          <h3 className="pt-2 text-lg font-semibold">{g.s4.howTitle}</h3>
          <ul className="space-y-1.5">{g.s4.how.map((li, i) => <li key={i}>{li}</li>)}</ul>
          <h3 className="pt-2 text-lg font-semibold">{g.s4.mountTitle}</h3>
          <pre className="overflow-x-auto rounded-lg border bg-card p-4 font-mono text-sm leading-6"><code>{MOUNT_CODE}</code></pre>

          <h2>{g.limitsTitle}</h2>
          <ul className="space-y-1.5">{g.limits.map((li, i) => <li key={i}>{li}</li>)}</ul>

          <h2>{g.pickTitle}</h2>
          <p>{g.pick}</p>
          <p>
            <Link href={`${paths.home[locale]}#waitlist`} className="text-primary underline underline-offset-4">{g.ctaLink}</Link> {g.cta}
          </p>
        </article>
      </main>
    </div>
  )
}
