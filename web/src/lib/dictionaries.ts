import type { Locale } from "./i18n"

export interface Dict {
  meta: { title: string; description: string; ogAlt: string }
  nav: { waitlist: string; switchLabel: string; switchAria: string }
  hero: { badge: string; h1a: string; h1b: string; lead: string; cta: string; termComment: string; termAria: string }
  screenshot: { alt: string; caption: string }
  how: { title: string; lead: string; pyTitle: string; nodeTitle: string; pyCode: string; nodeCode: string; note: string }
  features: { title: string; items: { key: string; title: string; text: string }[] }
  waitlist: {
    title: string; lead: string; emailPlaceholder: string; emailAria: string; usePlaceholder: string; useAria: string
    join: string; sending: string; ok: string
    errors: { invalid_email: string; not_connected: string; server_error: string; network: string }
  }
  faq: { title: string; items: { q: string; a: string }[] }
  footer: { guideLink: string; copyright: string; guidesAria: string }
}

const en: Dict = {
  meta: {
    title: "Veneer: generate a web app (PWA) from your OpenAPI backend",
    description:
      "Veneer reads your OpenAPI contract and serves an installable web app with lists, forms and login. For FastAPI and Node backends, no frontend team needed.",
    ogAlt: "Veneer: generate a web app (PWA) from your OpenAPI backend",
  },
  nav: { waitlist: "Join the waitlist", switchLabel: "Português", switchAria: "Ver esta página em português" },
  hero: {
    badge: "Early access · Python and Node",
    h1a: "Your backend already has a contract. ",
    h1b: "Get the app.",
    lead: "Veneer reads your API's OpenAPI document and serves an installable web app (PWA) with lists, forms and login. No frontend team required.",
    cta: "Get early access",
    termComment: "# any backend that has an OpenAPI document",
    termAria: "Example: the Veneer command line",
  },
  screenshot: {
    alt: "Generated list screen for an items resource: search box, sortable columns, edit and delete actions",
    caption: "Real screenshot of the generated UI for a small demo FastAPI app (9 items). Nothing was written by hand for this screen. The product UI is bilingual (English and Brazilian Portuguese).",
  },
  how: {
    title: "How it works",
    lead: "Veneer reads your OpenAPI document, works out the resources (list, detail, create, update, delete) and serves a ready UI next to your API. Your contract stays the single source of truth.",
    pyTitle: "Python / FastAPI",
    nodeTitle: "Node / Express",
    pyCode: "from veneer.fastapi import mount\n\nmount(app)   # UI at /app",
    nodeCode: 'import { veneer } from "veneer"\n\napp.use("/app", veneer({ spec }))',
    note: "Snippets show the intended API of the pre-release adapters; neither package is published yet.",
  },
  features: {
    title: "What you get",
    items: [
      { key: "layout", title: "Screens from your schema", text: "List, detail and edit forms generated from your endpoints and models." },
      { key: "phone", title: "Installable PWA", text: "Manifest, service worker and offline shell from day one." },
      { key: "lock", title: "Login included", text: "Bearer-token auth wired to the API you already have." },
      { key: "search", title: "Search, sort, pages", text: "Pages and searches through your API when it declares limit/offset, page/size or a q parameter. Sorting covers the loaded page." },
      { key: "layers", title: "Python and Node", text: "FastAPI and Express-style adapters share one UI bundle and one contract." },
      { key: "terminal", title: "Or just a CLI", text: "veneer serve points the UI at any backend that publishes an OpenAPI file." },
    ],
  },
  waitlist: {
    title: "Early access",
    lead: "Tell us your email and what you would build first. We only use it to write to you about Veneer.",
    emailPlaceholder: "you@company.com",
    emailAria: "Email",
    usePlaceholder: "What backend do you need a UI for?",
    useAria: "Use case",
    join: "Join",
    sending: "Sending…",
    ok: "You are on the list. Thank you!",
    errors: {
      invalid_email: "Please enter a valid email.",
      not_connected: "Waitlist is not connected yet. Nothing was saved.",
      server_error: "Something went wrong. Please try again.",
      network: "Network error. Please try again.",
    },
  },
  faq: {
    title: "Questions",
    items: [
      { q: "Is it available today?", a: "Not yet. Veneer works end to end in our tests, but it is not published and there is no installer for the public. The waitlist decides who gets early access and what we polish first." },
      { q: "Which stacks work?", a: "Python with FastAPI is the most tested path. A Node adapter (Express-style middleware) exists and passes its tests, with less real-world mileage. Fastify, Koa and others are not verified." },
      { q: "What does the UI cover?", a: "Login with a bearer token, list (search, sort, pages), create, edit and delete, built from your OpenAPI schemas, in English or Brazilian Portuguese. Endpoints it cannot map to a screen are listed, never hidden." },
      { q: "Is it open source?", a: "No, Veneer will be a closed-source, paid product. Pricing is not defined yet." },
      { q: "What do you do with my email?", a: "It is used only to write to you about Veneer. Nothing else." },
    ],
  },
  footer: {
    guideLink: "Guide: add a web UI to a FastAPI or Node backend from OpenAPI",
    copyright: "© Veneer. Early access: nothing is for sale yet.",
    guidesAria: "Guides",
  },
}

const pt: Dict = {
  meta: {
    title: "Veneer: gere um app web (PWA) a partir do seu backend OpenAPI",
    description:
      "O Veneer lê seu contrato OpenAPI e serve um app web instalável com listas, formulários e login. Para backends FastAPI e Node, sem time de frontend.",
    ogAlt: "Veneer: gere um app web (PWA) a partir do seu backend OpenAPI",
  },
  nav: { waitlist: "Entrar na lista", switchLabel: "English", switchAria: "View this page in English" },
  hero: {
    badge: "Acesso antecipado · Python e Node",
    h1a: "Seu backend já tem um contrato. ",
    h1b: "Receba o app.",
    lead: "O Veneer lê o documento OpenAPI da sua API e serve um app web instalável (PWA) com listas, formulários e login. Sem precisar de time de frontend.",
    cta: "Quero acesso antecipado",
    termComment: "# qualquer backend que tenha um documento OpenAPI",
    termAria: "Exemplo: a linha de comando do Veneer",
  },
  screenshot: {
    alt: "Tela de listagem gerada para o recurso items: caixa de busca, colunas ordenáveis e ações de editar e excluir",
    caption: "Captura de tela real da interface gerada para uma pequena API de demonstração em FastAPI (9 itens). Nada foi escrito à mão para esta tela. A interface do produto é bilíngue (inglês e português do Brasil).",
  },
  how: {
    title: "Como funciona",
    lead: "O Veneer lê seu documento OpenAPI, descobre os recursos (listar, detalhar, criar, atualizar, excluir) e serve uma interface pronta ao lado da sua API. O seu contrato continua sendo a única fonte da verdade.",
    pyTitle: "Python / FastAPI",
    nodeTitle: "Node / Express",
    pyCode: "from veneer.fastapi import mount\n\nmount(app)   # UI em /app",
    nodeCode: 'import { veneer } from "veneer"\n\napp.use("/app", veneer({ spec }))',
    note: "Os trechos mostram a API pretendida dos adaptadores em pré-lançamento; nenhum dos pacotes está publicado ainda.",
  },
  features: {
    title: "O que você recebe",
    items: [
      { key: "layout", title: "Telas a partir do seu schema", text: "Listas, detalhes e formulários de edição gerados a partir dos seus endpoints e modelos." },
      { key: "phone", title: "PWA instalável", text: "Manifest, service worker e shell offline desde o primeiro dia." },
      { key: "lock", title: "Login incluído", text: "Autenticação por bearer token ligada à API que você já tem." },
      { key: "search", title: "Busca, ordenação, páginas", text: "Pagina e busca pela sua API quando ela declara limit/offset, page/size ou um parâmetro q. A ordenação cobre a página carregada." },
      { key: "layers", title: "Python e Node", text: "Adaptadores para FastAPI e no estilo Express compartilham o mesmo bundle de interface e o mesmo contrato." },
      { key: "terminal", title: "Ou só um CLI", text: "veneer serve aponta a interface para qualquer backend que publique um arquivo OpenAPI." },
    ],
  },
  waitlist: {
    title: "Acesso antecipado",
    lead: "Deixe seu email e o que você construiria primeiro. Usamos só para escrever a você sobre o Veneer.",
    emailPlaceholder: "voce@empresa.com",
    emailAria: "Email",
    usePlaceholder: "Para qual backend você precisa de uma interface?",
    useAria: "Caso de uso",
    join: "Entrar",
    sending: "Enviando…",
    ok: "Você está na lista. Obrigado!",
    errors: {
      invalid_email: "Informe um email válido.",
      not_connected: "A lista de espera ainda não está conectada. Nada foi salvo.",
      server_error: "Algo deu errado. Tente novamente.",
      network: "Erro de rede. Tente novamente.",
    },
  },
  faq: {
    title: "Perguntas",
    items: [
      { q: "Já está disponível?", a: "Ainda não. O Veneer funciona de ponta a ponta nos nossos testes, mas não está publicado e não há instalador para o público. A lista de espera define quem recebe acesso antecipado e o que vamos refinar primeiro." },
      { q: "Quais stacks funcionam?", a: "Python com FastAPI é o caminho mais testado. Existe um adaptador Node (middleware no estilo Express) que passa nos testes, com menos uso no mundo real. Fastify, Koa e outros não foram verificados." },
      { q: "O que a interface cobre?", a: "Login com bearer token, listagem (busca, ordenação, páginas), criação, edição e exclusão, geradas a partir dos seus schemas OpenAPI, em inglês ou português do Brasil. Endpoints que ela não consegue mapear para uma tela são listados, nunca escondidos." },
      { q: "É open source?", a: "Não, o Veneer será um produto pago e de código fechado. O preço ainda não está definido." },
      { q: "O que vocês fazem com o meu email?", a: "Ele é usado só para escrever a você sobre o Veneer. Nada além disso." },
    ],
  },
  footer: {
    guideLink: "Guia: adicione uma interface web a um backend FastAPI ou Node a partir do OpenAPI",
    copyright: "© Veneer. Acesso antecipado: nada está à venda ainda.",
    guidesAria: "Guias",
  },
}

export const dictionaries: Record<Locale, Dict> = { en, pt }
export const dict = (l: Locale): Dict => dictionaries[l]
