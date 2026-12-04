import { token } from "./api"

const STATE_KEY = "veneer.state"
const HANDOFF = "#access_token="

/**
 * Login hand-off. The app sends the browser to the backend's login with ?return=<app url>&state=<random>.
 * The login redirects back to <return>#access_token=<token>&state=<same state>. The state must match the one
 * kept in this tab, otherwise a link someone else crafted could sign you in with their token.
 */
export function readHandoff(hash: string, expectedState: string | null): { token: string } | null {
  if (!hash.startsWith(HANDOFF)) return null
  const p = new URLSearchParams(hash.slice(1))
  const t = p.get("access_token") ?? ""
  const s = p.get("state") ?? ""
  if (!expectedState || s !== expectedState) return null
  if (!t || t.length > 4096 || !/^[A-Za-z0-9\-._~+/=]+$/.test(t)) return null
  return { token: t }
}

export function loginRedirectUrl(loginUrl: string, here: Pick<Location, "href" | "origin" | "pathname" | "search">, state: string): string {
  const u = new URL(loginUrl, here.href)
  u.searchParams.set("return", here.origin + here.pathname + here.search)
  u.searchParams.set("state", state)
  return u.toString()
}

export function startLogin(loginUrl: string) {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const state = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("")
  sessionStorage.setItem(STATE_KEY, state)
  location.assign(loginRedirectUrl(loginUrl, location, state))
}

/** On page load: take a hand-off out of the URL (always removing it from the address bar) and store the token. */
export function consumeHandoff(): "none" | "ok" | "failed" {
  const hash = location.hash
  if (!hash.startsWith(HANDOFF)) return "none"
  const result = readHandoff(hash, sessionStorage.getItem(STATE_KEY))
  sessionStorage.removeItem(STATE_KEY)
  history.replaceState(null, "", location.pathname + location.search + "#/")
  if (!result) return "failed"
  token.set(result.token)
  return "ok"
}
