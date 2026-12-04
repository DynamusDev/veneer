/**
 * Who may see which screens: a login hand-off URL and a static allow-list of operations.
 * Port of python/src/veneer/access.py; both are tested against fixtures/access/cases.json.
 *
 * `allow` only decides which buttons and screens the UI shows. It is not authorization: your API must
 * enforce permissions itself, because anyone can call it without this UI.
 */
export const OPS = ["list", "detail", "create", "update", "delete"] as const
export type Op = (typeof OPS)[number]
export type Allow = Record<string, Op[]>
export interface Auth {
  loginUrl: string
}

export class AccessError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "AccessError"
  }
}

const BAD_URL_CHARS = new Set(["\"", "'", "<", ">", "`", "\\"])

function loginUrlOk(s: string): boolean {
  if (s.length > 2048 || [...s].some((c) => /\s/.test(c) || BAD_URL_CHARS.has(c) || c.charCodeAt(0) < 32)) return false
  if (s.startsWith("/")) return !s.startsWith("//")
  return s.startsWith("https://") && s.length > "https://".length
}

/** `{ loginUrl }` (https URL or a path starting with /), or null for "no external login". */
export function validateAuth(auth: unknown): Auth | null {
  if (auth === null || auth === undefined) return null
  if (typeof auth !== "object" || Array.isArray(auth)) throw new AccessError("auth must be an object, for example { loginUrl: '/auth/login' }")
  const input = auth as Record<string, unknown>
  const unknown = Object.keys(input).filter((k) => k !== "loginUrl").sort()
  if (unknown.length) throw new AccessError(`unknown auth key(s): ${unknown.join(", ")} (allowed: loginUrl)`)
  if (!("loginUrl" in input)) return null
  const url = input.loginUrl
  if (typeof url !== "string" || !loginUrlOk(url)) throw new AccessError("auth loginUrl must be an https:// URL or a path starting with /")
  return { loginUrl: url }
}

/** `{ "*": [...], items: [...] }`; a resource's own entry overrides "*". Operations are deduplicated and ordered. */
export function validateAllow(allow: unknown): Allow | null {
  if (allow === null || allow === undefined) return null
  if (typeof allow !== "object" || Array.isArray(allow)) throw new AccessError("allow must be an object such as { '*': ['list', 'detail'] }")
  const out: Allow = {}
  for (const [key, ops] of Object.entries(allow as Record<string, unknown>)) {
    if (!Array.isArray(ops)) throw new AccessError("allow maps a resource name (or '*') to a list of operations")
    const bad = ops.filter((o) => !(OPS as readonly unknown[]).includes(o))
    if (bad.length) throw new AccessError(`unknown operation(s) ${JSON.stringify(bad)} for '${key}' (allowed: ${OPS.join(", ")})`)
    out[key] = OPS.filter((o) => ops.includes(o))
  }
  return out
}

/** A copy of the model with the operations that are not allowed removed. */
export function applyAllow<M extends { resources: { name: string; operations: Record<string, unknown> }[] }>(model: M, allow: Allow | null): M {
  if (!allow) return model
  const dflt = allow["*"]
  return {
    ...model,
    resources: model.resources.map((r) => {
      const ops = Object.prototype.hasOwnProperty.call(allow, r.name) ? allow[r.name] : dflt
      if (!ops) return r
      return { ...r, operations: Object.fromEntries(Object.entries(r.operations).filter(([k]) => (ops as string[]).includes(k))) }
    }),
  }
}
