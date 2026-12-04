import { createContext } from "preact"
import { useContext } from "preact/hooks"
import type { FieldError } from "./lib"

export type Lang = "en" | "pt"
export const LANGS: Lang[] = ["en", "pt"]
const KEY = "veneer.lang"

export interface Dict {
  htmlLang: string
  switchTo: string // label of the OTHER language, shown on the switch button
  switchAria: string
  loading: string
  loadError: (status: number) => string
  pickResource: string
  resourcesAria: string
  logout: string
  hiddenEndpoints: (n: number) => string
  signIn: string
  apiToken: string
  continue: string
  tokenNote: string
  continueToSignIn: string
  ssoNote: string
  loginFailed: string
  confirmDelete: (resource: string, id: string) => string
  create: string
  noListEndpoint: string
  yes: string
  no: string
  noMatches: string
  nothingYet: string
  search: string
  searchPage: string
  noteServerSearch: string
  noteLoadedPage: string
  edit: string
  delete: string
  previous: string
  next: string
  pageOf: (page: number, pages: number | null) => string
  rowsTotal: (n: number) => string
  rowsOnPage: (n: number) => string
  createTitle: (resource: string) => string
  editTitle: (resource: string, id: string) => string
  noFields: string
  cancel: string
  save: string
  saving: string
  errors: Record<FieldError, string>
}

const en: Dict = {
  htmlLang: "en",
  switchTo: "Português",
  switchAria: "Mudar para português",
  loading: "Loading…",
  loadError: (s) => `Could not load the app model (${s}).`,
  pickResource: "Pick a resource.",
  resourcesAria: "Resources",
  logout: "Log out",
  hiddenEndpoints: (n) => `${n} endpoint(s) not shown`,
  signIn: "Sign in",
  apiToken: "API token",
  continue: "Continue",
  tokenNote: "The token is sent as a Bearer header and kept only for this browser session.",
  continueToSignIn: "Continue to sign in",
  ssoNote: "You will be sent to your organisation's login and brought back here.",
  loginFailed: "Sign-in could not be completed. Please try again.",
  confirmDelete: (r, id) => `Delete ${r} ${id}?`,
  create: "New",
  noListEndpoint: "This resource has no list endpoint.",
  yes: "Yes",
  no: "No",
  noMatches: "No matches.",
  nothingYet: "Nothing here yet.",
  search: "Search…",
  searchPage: "Search this page…",
  noteServerSearch: "Search is done by the API; sorting applies to the loaded page only.",
  noteLoadedPage: "Search and sorting apply to the loaded page only.",
  edit: "Edit",
  delete: "Delete",
  previous: "Previous",
  next: "Next",
  pageOf: (p, pages) => (pages === null ? `Page ${p}` : `Page ${p} of ${pages}`),
  rowsTotal: (n) => `${n} rows`,
  rowsOnPage: (n) => `${n} rows on this page`,
  createTitle: (r) => `Create (${r})`,
  editTitle: (r, id) => `Edit ${r} #${id}`,
  noFields: "No editable fields were found in the API schema.",
  cancel: "Cancel",
  save: "Save",
  saving: "Saving…",
  errors: { required: "Required", number: "Number", integer: "Whole number", invalid_json: "Invalid JSON" },
}

const pt: Dict = {
  htmlLang: "pt-BR",
  switchTo: "English",
  switchAria: "Switch to English",
  loading: "Carregando…",
  loadError: (s) => `Não foi possível carregar o modelo do app (${s}).`,
  pickResource: "Escolha um recurso.",
  resourcesAria: "Recursos",
  logout: "Sair",
  hiddenEndpoints: (n) => `${n} endpoint(s) não exibido(s)`,
  signIn: "Entrar",
  apiToken: "Token da API",
  continue: "Continuar",
  tokenNote: "O token é enviado como cabeçalho Bearer e fica guardado só durante esta sessão do navegador.",
  continueToSignIn: "Continuar para entrar",
  ssoNote: "Você será levado ao login da sua organização e trazido de volta para cá.",
  loginFailed: "Não foi possível concluir a entrada. Tente novamente.",
  confirmDelete: (r, id) => `Excluir ${r} ${id}?`,
  create: "Novo",
  noListEndpoint: "Este recurso não tem endpoint de listagem.",
  yes: "Sim",
  no: "Não",
  noMatches: "Nenhum resultado.",
  nothingYet: "Nada por aqui ainda.",
  search: "Buscar…",
  searchPage: "Buscar nesta página…",
  noteServerSearch: "A busca é feita pela API; a ordenação vale só para a página carregada.",
  noteLoadedPage: "A busca e a ordenação valem só para a página carregada.",
  edit: "Editar",
  delete: "Excluir",
  previous: "Anterior",
  next: "Próxima",
  pageOf: (p, pages) => (pages === null ? `Página ${p}` : `Página ${p} de ${pages}`),
  rowsTotal: (n) => `${n} linhas`,
  rowsOnPage: (n) => `${n} linhas nesta página`,
  createTitle: (r) => `Criar (${r})`,
  editTitle: (r, id) => `Editar ${r} #${id}`,
  noFields: "Nenhum campo editável foi encontrado no schema da API.",
  cancel: "Cancelar",
  save: "Salvar",
  saving: "Salvando…",
  errors: { required: "Obrigatório", number: "Número", integer: "Número inteiro", invalid_json: "JSON inválido" },
}

export const dictionaries: Record<Lang, Dict> = { en, pt }

/** Saved choice wins; otherwise the browser language (any pt-* means Portuguese); otherwise English. */
export function detectLang(saved: string | null, browser: readonly string[]): Lang {
  if (saved === "en" || saved === "pt") return saved
  for (const l of browser) {
    const base = l.toLowerCase().split("-")[0]
    if (base === "pt") return "pt"
    if (base === "en") return "en"
  }
  return "en"
}

export function loadLang(): Lang {
  let saved: string | null = null
  try { saved = localStorage.getItem(KEY) } catch { /* storage blocked */ }
  return detectLang(saved, navigator.languages?.length ? navigator.languages : [navigator.language])
}

export function saveLang(l: Lang) {
  try { localStorage.setItem(KEY, l) } catch { /* storage blocked */ }
  document.documentElement.lang = dictionaries[l].htmlLang
}

export const LangContext = createContext<Dict>(en)
export const useT = () => useContext(LangContext)
