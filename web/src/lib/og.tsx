import { ImageResponse } from "next/og"
import type { Locale } from "./i18n"

export const OG_SIZE = { width: 1200, height: 630 }

const copy: Record<Locale, { a: string; b: string; sub: string }> = {
  en: { a: "Your backend already has a contract.", b: "Get the app.", sub: "OpenAPI in, installable web app (PWA) out. FastAPI and Node." },
  pt: { a: "Seu backend já tem um contrato.", b: "Receba o app.", sub: "OpenAPI entra, app web instalável (PWA) sai. FastAPI e Node." },
}

export function ogImage(locale: Locale) {
  const c = copy[locale]
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#04100a", color: "#d8f3e6" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20, color: "#2ee59d", fontSize: 44, fontWeight: 700 }}>
          <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="#2ee59d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 7l9-4 9 4-9 4-9-4z" />
            <path d="M3 12l9 4 9-4" />
            <path d="M3 17l9 4 9-4" />
          </svg>
          Veneer
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", marginTop: 36, fontSize: 76, fontWeight: 800, lineHeight: 1.05, letterSpacing: -2 }}>
          {c.a}&nbsp;<span style={{ color: "#2ee59d" }}>{c.b}</span>
        </div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#7fa493" }}>{c.sub}</div>
      </div>
    ),
    OG_SIZE,
  )
}
