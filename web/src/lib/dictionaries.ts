import type { Locale } from "./i18n"

export interface Dict {
  meta: { title: string; description: string; ogAlt: string }
  nav: { waitlist: string; switchLabel: string; switchAria: string }
  hero: { try: string; badge: string; h1a: string; h1b: string; lead: string; cta: string; termComment: string; termAria: string }
  screenshot: { alt: string; caption: string; brandedAlt: string; brandedCaption: string }
  how: { title: string; lead: string; pyTitle: string; nodeTitle: string; pyCode: string; nodeCode: string; note: string }
  features: { title: string; items: { key: string; title: string; text: string }[] }
  waitlist: {
    title: string; lead: string; emailPlaceholder: string; emailAria: string; usePlaceholder: string; useAria: string
    join: string; sending: string; ok: string
    errors: { invalid_email: string; not_connected: string; server_error: string; network: string }
  }
  faq: { title: string; items: { q: string; a: string }[] }
  footer: { guideLink: string; playgroundLink: string; copyright: string; guidesAria: string }
  playground: {
    metaTitle: string; metaDescription: string; h1: string; lead: string; privacy: string
    specLabel: string; specPlaceholder: string; loadExample: string; chooseFile: string; clear: string
    brandTitle: string; nameLabel: string; namePlaceholder: string; accentLabel: string; accentInvalid: string
    empty: string; invalidJson: string; notOpenapi: string; tooBig: string; found: string; hidden: string
    listTab: string; formTab: string; operations: string; pagination: string; search: string; none: string
    nestedUnder: string; required: string; sampleNote: string; unsupportedTitle: string; newButton: string
    paginationOffset: string; paginationPage: string; searchParam: string; cta: string; ctaLink: string; previewAria: string
  }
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
    try: "Try it with your OpenAPI",
    badge: "Early access · Python and Node",
    h1a: "Your backend already has a contract. ",
    h1b: "Get the app.",
    lead: "Veneer reads your API's OpenAPI document and serves an installable web app (PWA) with lists, forms and login. No frontend team required.",
    cta: "Get early access",
    termComment: "# any backend that has an OpenAPI document",
    termAria: "Example: the Veneer command line",
  },
  screenshot: {
    alt: "Generated list screen for an items resource: search box, sortable columns, status dots, edit and delete actions",
    caption: "Real screenshot of the generated UI for a small demo FastAPI app. Nothing was written by hand for this screen. The product UI is bilingual (English and Brazilian Portuguese).",
    brandedAlt: "The same generated screen carrying another company's name, logo and accent colour",
    brandedCaption: "The same app with a name, accent colour and logo set in one line of configuration. Nothing on the page says Veneer.",
  },
  how: {
    title: "How it works",
    lead: "Veneer reads your OpenAPI document, works out the resources (list, detail, create, update, delete) and serves a ready UI next to your API. Your contract stays the single source of truth.",
    pyTitle: "Python / FastAPI",
    nodeTitle: "Node / Express",
    pyCode: "from veneer.fastapi import mount\n\nmount(app)   # UI at /app",
    nodeCode: 'import { veneer } from "veneerkit"\n\napp.use("/app", veneer({ spec }))',
    note: "Snippets show the intended API of the pre-release adapters; neither package is published yet.",
  },
  features: {
    title: "What you get",
    items: [
      { key: "layout", title: "Screens from your schema", text: "List, detail and edit forms generated from your endpoints and models." },
      { key: "phone", title: "Installable PWA", text: "Manifest, service worker and offline shell from day one." },
      { key: "lock", title: "Login included", text: "Bearer-token login, or a hand-off to your own sign-in page." },
      { key: "search", title: "Search, sort, pages", text: "Pages and searches through your API when it declares limit/offset, page/size or a q parameter. Sorting covers the loaded page." },
      { key: "layers", title: "Python and Node", text: "FastAPI and Express-style adapters share one UI bundle and one contract." },
      { key: "terminal", title: "Or just a CLI", text: "veneer serve points the UI at any backend that publishes an OpenAPI file." },
      { key: "palette", title: "Your brand, not ours", text: "Set a name, accent colour, logo and install icon, and the app carries your client's brand instead of ours." },
      { key: "shield", title: "Stays inside your backend", text: "The generated app only talks to your own API. It has no analytics and sends nothing to us." },
      { key: "info", title: "Honest limits", text: "CRUD screens only. No built-in SSO provider, per-user roles or file uploads yet; hiding screens is not authorization." },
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
      { q: "Is it available today?", a: "As an alpha. You can install it from PyPI (pip install veneerkit) and npm (npm install veneerkit) and try it in development and staging under an evaluation licence. Production use is not allowed yet and nothing is for sale. The waitlist is how we tell you when there is a paid version and what we polish first." },
      { q: "Which stacks work?", a: "Python with FastAPI is the most tested path. A Node adapter (Express-style middleware) exists and passes its tests, with less real-world mileage. Fastify, Koa and others are not verified." },
      { q: "What does the UI cover?", a: "Login with a bearer token or a hand-off to your own sign-in page, list (search, sort, pages), create, edit and delete, built from your OpenAPI schemas, in English or Brazilian Portuguese. Endpoints it cannot map to a screen are listed, never hidden." },
      { q: "Is it open source?", a: "No, Veneer will be a closed-source, paid product. Pricing is not defined yet." },
      { q: "What do you do with my email?", a: "It is used only to write to you about Veneer. Nothing else." },
      { q: "Can I use it under my client's brand?", a: "Yes. You set the name, accent colour, logo and install icon, and nothing on the screen says Veneer. We checked the page text and the tab title; the installed-app icon on a real phone is not verified yet." },
      { q: "What about SSO, roles and audit logs?", a: "Partly. Login can be a bearer token, or you point Veneer at your own sign-in page (it can use OIDC or anything else) and it takes the token that page hands back; Veneer does not talk to identity providers itself, and so far this was tested with a plain redirect, not a real provider. You can hide create, edit and delete for the whole app or per resource, but that only removes screens: your API must still enforce who may do what, because anyone can call it without this UI. Every call from the UI carries an X-Veneer-Action header (for example items.update) so your backend can tell UI edits apart in its audit log. Per-user roles and a built-in audit log do not exist. If you need them, say so in the waitlist form: it decides what we build next." },
    ],
  },
  footer: {
    guideLink: "Guide: add a web UI to a FastAPI or Node backend from OpenAPI",
    playgroundLink: "Playground: preview the screens from your OpenAPI file",
    copyright: "© Veneer. Early access: nothing is for sale yet.",
    guidesAria: "Guides",
  },
  playground: {
    metaTitle: "Preview the web app from your OpenAPI file",
    metaDescription: "Paste an OpenAPI document and see the screens Veneer would generate: lists, forms and the endpoints it cannot map. It runs in your browser and nothing is uploaded.",
    h1: "See your API as a web app",
    lead: "Paste an OpenAPI document (JSON) and see which screens Veneer would generate, with your own name and accent colour.",
    privacy: "It runs in your browser. Your file is not uploaded and nothing is sent to us.",
    specLabel: "OpenAPI document (JSON)",
    specPlaceholder: "Paste the contents of your /openapi.json here",
    loadExample: "Load an example",
    chooseFile: "Choose a file",
    clear: "Clear",
    brandTitle: "Put your brand on it",
    nameLabel: "App name",
    namePlaceholder: "Acme Orders",
    accentLabel: "Accent colour",
    accentInvalid: "Use a hex colour like #0ea5e9.",
    empty: "Paste a document or load the example to see the screens.",
    invalidJson: "This is not valid JSON. Veneer reads JSON only (FastAPI serves it at /openapi.json).",
    notOpenapi: "This JSON is not a supported OpenAPI document (3.0 or 3.1)",
    tooBig: "That file is too large (5 MB at most).",
    found: "{n} resource(s) found",
    hidden: "{n} endpoint(s) not shown",
    listTab: "List screen",
    formTab: "Create and edit form",
    operations: "Operations",
    pagination: "Pagination",
    search: "Search",
    none: "not detected",
    nestedUnder: "Nested under {n}",
    required: "required",
    sampleNote: "Preview only: the rows are made up. The real screens call your API.",
    unsupportedTitle: "Not shown, and why",
    newButton: "New",
    paginationOffset: "limit / offset, done by your API",
    paginationPage: "page / size, done by your API",
    searchParam: "sent to your API as ?{n}=",
    cta: "Like what you see?",
    ctaLink: "Join the waitlist",
    previewAria: "Preview of the generated app",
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
    try: "Teste com o seu OpenAPI",
    badge: "Acesso antecipado · Python e Node",
    h1a: "Seu backend já tem um contrato. ",
    h1b: "Receba o app.",
    lead: "O Veneer lê o documento OpenAPI da sua API e serve um app web instalável (PWA) com listas, formulários e login. Sem precisar de time de frontend.",
    cta: "Quero acesso antecipado",
    termComment: "# qualquer backend que tenha um documento OpenAPI",
    termAria: "Exemplo: a linha de comando do Veneer",
  },
  screenshot: {
    alt: "Tela de listagem gerada para o recurso items: caixa de busca, colunas ordenáveis, pontos de status, ações de editar e excluir",
    caption: "Captura de tela real da interface gerada para uma pequena API de demonstração em FastAPI. Nada foi escrito à mão para esta tela. A interface do produto é bilíngue (inglês e português do Brasil).",
    brandedAlt: "A mesma tela gerada com o nome, o logo e a cor de acento de outra empresa",
    brandedCaption: "O mesmo app com nome, cor de acento e logo definidos em uma linha de configuração. Nada na página diz Veneer.",
  },
  how: {
    title: "Como funciona",
    lead: "O Veneer lê seu documento OpenAPI, descobre os recursos (listar, detalhar, criar, atualizar, excluir) e serve uma interface pronta ao lado da sua API. O seu contrato continua sendo a única fonte da verdade.",
    pyTitle: "Python / FastAPI",
    nodeTitle: "Node / Express",
    pyCode: "from veneer.fastapi import mount\n\nmount(app)   # UI em /app",
    nodeCode: 'import { veneer } from "veneerkit"\n\napp.use("/app", veneer({ spec }))',
    note: "Os trechos mostram a API pretendida dos adaptadores em pré-lançamento; nenhum dos pacotes está publicado ainda.",
  },
  features: {
    title: "O que você recebe",
    items: [
      { key: "layout", title: "Telas a partir do seu schema", text: "Listas, detalhes e formulários de edição gerados a partir dos seus endpoints e modelos." },
      { key: "phone", title: "PWA instalável", text: "Manifest, service worker e shell offline desde o primeiro dia." },
      { key: "lock", title: "Login incluído", text: "Login por bearer token, ou repasse para a sua própria página de entrada." },
      { key: "search", title: "Busca, ordenação, páginas", text: "Pagina e busca pela sua API quando ela declara limit/offset, page/size ou um parâmetro q. A ordenação cobre a página carregada." },
      { key: "layers", title: "Python e Node", text: "Adaptadores para FastAPI e no estilo Express compartilham o mesmo bundle de interface e o mesmo contrato." },
      { key: "terminal", title: "Ou só um CLI", text: "veneer serve aponta a interface para qualquer backend que publique um arquivo OpenAPI." },
      { key: "palette", title: "A sua marca, não a nossa", text: "Defina nome, cor de acento, logo e ícone de instalação, e o app leva a marca do seu cliente em vez da nossa." },
      { key: "shield", title: "Fica dentro do seu backend", text: "O app gerado só conversa com a sua própria API. Não tem analytics e não envia nada para nós." },
      { key: "info", title: "Limites sem enrolação", text: "Só telas de CRUD. Ainda não há provedor de SSO embutido, papéis por usuário nem upload de arquivos; esconder telas não é autorização." },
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
      { q: "Já está disponível?", a: "Como alfa. Você pode instalar pelo PyPI (pip install veneerkit) e pelo npm (npm install veneerkit) e testar em desenvolvimento e staging com uma licença de avaliação. Uso em produção ainda não é permitido e nada está à venda. A lista de espera é como avisamos quando houver uma versão paga e o que vamos refinar primeiro." },
      { q: "Quais stacks funcionam?", a: "Python com FastAPI é o caminho mais testado. Existe um adaptador Node (middleware no estilo Express) que passa nos testes, com menos uso no mundo real. Fastify, Koa e outros não foram verificados." },
      { q: "O que a interface cobre?", a: "Login com bearer token ou repasse para a sua própria página de entrada, listagem (busca, ordenação, páginas), criação, edição e exclusão, geradas a partir dos seus schemas OpenAPI, em inglês ou português do Brasil. Endpoints que ela não consegue mapear para uma tela são listados, nunca escondidos." },
      { q: "É open source?", a: "Não, o Veneer será um produto pago e de código fechado. O preço ainda não está definido." },
      { q: "O que vocês fazem com o meu email?", a: "Ele é usado só para escrever a você sobre o Veneer. Nada além disso." },
      { q: "Posso usar com a marca do meu cliente?", a: "Sim. Você define nome, cor de acento, logo e ícone de instalação, e nada na tela diz Veneer. Conferimos o texto da página e o título da aba; o ícone do app instalado em um celular de verdade ainda não foi verificado." },
      { q: "E SSO, papéis e logs de auditoria?", a: "Em parte. O login pode ser um bearer token, ou você aponta o Veneer para a sua própria página de entrada (pode usar OIDC ou qualquer outra coisa) e ele pega o token que ela devolve; o Veneer não conversa com provedores de identidade, e até agora isso foi testado com um redirecionamento simples, não com um provedor real. Você pode esconder criar, editar e excluir no app inteiro ou por recurso, mas isso só tira telas: a sua API ainda precisa decidir quem pode o quê, porque qualquer pessoa chama a API sem esta interface. Toda chamada da interface leva um cabeçalho X-Veneer-Action (por exemplo items.update), para o seu backend distinguir edições feitas pela interface na trilha de auditoria dele. Papéis por usuário e trilha de auditoria embutida não existem. Se você precisa deles, diga no formulário da lista de espera: isso define o que construímos a seguir." },
    ],
  },
  footer: {
    guideLink: "Guia: adicione uma interface web a um backend FastAPI ou Node a partir do OpenAPI",
    playgroundLink: "Playground: veja as telas geradas a partir do seu arquivo OpenAPI",
    copyright: "© Veneer. Acesso antecipado: nada está à venda ainda.",
    guidesAria: "Guias",
  },
  playground: {
    metaTitle: "Veja o app web gerado a partir do seu arquivo OpenAPI",
    metaDescription: "Cole um documento OpenAPI e veja as telas que o Veneer geraria: listas, formulários e os endpoints que ele não consegue mapear. Roda no seu navegador e nada é enviado.",
    h1: "Veja a sua API como um app web",
    lead: "Cole um documento OpenAPI (JSON) e veja quais telas o Veneer geraria, com o seu nome e a sua cor de acento.",
    privacy: "Roda no seu navegador. O seu arquivo não é enviado e nada chega até nós.",
    specLabel: "Documento OpenAPI (JSON)",
    specPlaceholder: "Cole aqui o conteúdo do seu /openapi.json",
    loadExample: "Carregar um exemplo",
    chooseFile: "Escolher um arquivo",
    clear: "Limpar",
    brandTitle: "Coloque a sua marca",
    nameLabel: "Nome do app",
    namePlaceholder: "Acme Pedidos",
    accentLabel: "Cor de acento",
    accentInvalid: "Use uma cor hexadecimal como #0ea5e9.",
    empty: "Cole um documento ou carregue o exemplo para ver as telas.",
    invalidJson: "Isto não é um JSON válido. O Veneer lê só JSON (o FastAPI serve em /openapi.json).",
    notOpenapi: "Este JSON não é um documento OpenAPI suportado (3.0 ou 3.1)",
    tooBig: "Esse arquivo é grande demais (no máximo 5 MB).",
    found: "{n} recurso(s) encontrado(s)",
    hidden: "{n} endpoint(s) não exibido(s)",
    listTab: "Tela de listagem",
    formTab: "Formulário de criar e editar",
    operations: "Operações",
    pagination: "Paginação",
    search: "Busca",
    none: "não detectada",
    nestedUnder: "Aninhado em {n}",
    required: "obrigatório",
    sampleNote: "Só uma prévia: as linhas são inventadas. As telas de verdade chamam a sua API.",
    unsupportedTitle: "Não exibidos, e por quê",
    newButton: "Novo",
    paginationOffset: "limit / offset, feita pela sua API",
    paginationPage: "page / size, feita pela sua API",
    searchParam: "enviada à sua API como ?{n}=",
    cta: "Gostou do que viu?",
    ctaLink: "Entre na lista de espera",
    previewAria: "Prévia do app gerado",
  },
}

export const dictionaries: Record<Locale, Dict> = { en, pt }
export const dict = (l: Locale): Dict => dictionaries[l]
