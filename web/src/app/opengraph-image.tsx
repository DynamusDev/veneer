import { ImageResponse } from "next/og"

export const alt = "Veneer: generate a web app (PWA) from your OpenAPI backend"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpengraphImage() {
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
          Your backend already has a contract.&nbsp;<span style={{ color: "#2ee59d" }}>Get the app.</span>
        </div>
        <div style={{ marginTop: 32, fontSize: 32, color: "#7fa493" }}>OpenAPI in, installable web app (PWA) out. FastAPI and Node.</div>
      </div>
    ),
    size,
  )
}
