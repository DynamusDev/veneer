import type { Theme } from "./types"

/** Page background the accent has to read against (same value as --bg in styles.css). */
export const BG = "#07110c"
const WHITE: Rgb = [255, 255, 255]
type Rgb = [number, number, number]

export function parseHex(hex: string): Rgb | null {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex)
  if (!m) return null
  const h = m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as Rgb
}

export const toHex = (c: Rgb) => "#" + c.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("")

function luminance([r, g, b]: Rgb): number {
  const f = (v: number) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
}

/** WCAG contrast ratio, 1 to 21. */
export function contrast(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Rgb

/**
 * Colours derived from the brand accent. The accent is used as text and icon colour on the dark page,
 * so a dark brand colour is lightened until it reaches 3:1 against the background. Text on a filled
 * button is whichever of near-black and white reads better on the accent.
 */
export function themeColors(accent: string, bg: string = BG): { accent: string; onAccent: string; hover: string } | null {
  const base = parseHex(accent)
  const back = parseHex(bg)
  if (!base || !back) return null
  let a = base
  for (let i = 0; i < 20 && contrast(a, back) < 3; i++) a = mix(a, WHITE, 0.1)
  const dark: Rgb = [3, 20, 12]
  return {
    accent: toHex(a),
    onAccent: contrast(a, dark) >= contrast(a, WHITE) ? toHex(dark) : "#ffffff",
    hover: toHex(mix(a, WHITE, 0.2)),
  }
}

/** Browser side effects of a theme: tab title, colours, favicon. Without a theme only the title is set. */
export function applyTheme(theme: Theme | null | undefined, name: string) {
  document.title = name
  const root = document.documentElement
  const colors = theme?.accent ? themeColors(theme.accent) : null
  if (colors) {
    root.style.setProperty("--g", colors.accent)
    root.style.setProperty("--on-g", colors.onAccent)
    root.style.setProperty("--g-hover", colors.hover)
  }
  const mark = theme?.icon || theme?.logo
  if (mark) {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (link) { link.href = mark; link.removeAttribute("type") }
  }
}
