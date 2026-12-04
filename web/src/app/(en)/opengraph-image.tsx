import { ogImage, OG_SIZE } from "@/lib/og"

export const alt = "Veneer: generate a web app (PWA) from your OpenAPI backend"
export const size = OG_SIZE
export const contentType = "image/png"

export default function OpengraphImage() {
  return ogImage("en")
}
