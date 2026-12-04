/**
 * White-label theme. Port of python/src/veneer/theme.py; both are tested against
 * fixtures/theme/cases.json. The accent ends up in CSS and the logo in an <img> on the page your
 * users see, so everything is checked against a short allow-list instead of being passed through.
 */
export interface Theme {
  name?: string
  accent?: string
  logo?: string
  icon?: string
}

export class ThemeError extends Error {
  constructor(message: string) {
    super(message)
    this.name = "ThemeError"
  }
}

const KEYS = ["name", "accent", "logo", "icon"] as const
const MAX_NAME = 60
const MAX_DATA_URI = 200_000
const DEFAULT_BG = "#07110c"
const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/
const DATA = /^data:image\/(?:png|jpeg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/]+={0,2}$/
const BAD_URL_CHARS = new Set(["\"", "'", "<", ">", "`", "\\"])

const hasControl = (s: string) => [...s].some((c) => c.charCodeAt(0) < 32 || c.charCodeAt(0) === 127)

function imageRefOk(s: string): boolean {
  if (s.startsWith("data:")) return s.length <= MAX_DATA_URI && DATA.test(s)
  if (s.length > 2048 || [...s].some((c) => /\s/.test(c) || BAD_URL_CHARS.has(c) || c.charCodeAt(0) < 32)) return false
  if (s.startsWith("/")) return !s.startsWith("//")
  if (s.startsWith("./") || s.startsWith("../")) return true
  return s.startsWith("https://") && s.length > "https://".length
}

/** The normalised theme (only the keys given), or null for "no theme". Throws ThemeError. */
export function validateTheme(theme: unknown): Theme | null {
  if (theme === null || theme === undefined) return null
  if (typeof theme !== "object" || Array.isArray(theme)) throw new ThemeError(`theme must be an object with any of: ${KEYS.join(", ")}`)
  const input = theme as Record<string, unknown>
  const unknown = Object.keys(input).filter((k) => !(KEYS as readonly string[]).includes(k)).sort()
  if (unknown.length) throw new ThemeError(`unknown theme key(s): ${unknown.join(", ")} (allowed: ${KEYS.join(", ")})`)
  const out: Theme = {}
  if ("name" in input) {
    const n = input.name
    if (typeof n !== "string" || !n.trim()) throw new ThemeError("theme name must be a non-empty string")
    const t = n.trim()
    if ([...t].length > MAX_NAME || hasControl(t)) throw new ThemeError(`theme name must be at most ${MAX_NAME} characters, without control characters`)
    out.name = t
  }
  if ("accent" in input) {
    const a = input.accent
    if (typeof a !== "string" || !HEX.test(a)) throw new ThemeError("theme accent must be a hex colour like #0ea5e9")
    let v = a.toLowerCase()
    if (v.length === 4) v = "#" + [...v.slice(1)].map((c) => c + c).join("")
    out.accent = v
  }
  for (const key of ["logo", "icon"] as const) {
    if (key in input) {
      const v = input[key]
      if (typeof v !== "string" || !imageRefOk(v)) {
        throw new ThemeError(`theme ${key} must be an https:// URL, a path starting with / or ./, or a base64 image data: URI`)
      }
      out[key] = v
    }
  }
  return Object.keys(out).length ? out : null
}

/** The web app manifest. With no `icon` in the theme the generic Veneer icons are used. */
export function manifestFor(theme: Theme | null, title = "") {
  const name = theme?.name || title || "App"
  const icons = theme?.icon
    ? [{ src: theme.icon, sizes: "512x512", purpose: "any" }]
    : [
        { src: "icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
        { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: "icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      ]
  return {
    name,
    short_name: [...name].slice(0, 12).join(""),
    start_url: "./",
    scope: "./",
    display: "standalone",
    background_color: DEFAULT_BG,
    theme_color: DEFAULT_BG,
    icons,
  }
}
