import { ogImage, OG_SIZE } from "@/lib/og"

export const alt = "Veneer: gere um app web (PWA) a partir do seu backend OpenAPI"
export const size = OG_SIZE
export const contentType = "image/png"

export default function OpengraphImage() {
  return ogImage("pt")
}
