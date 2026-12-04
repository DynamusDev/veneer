import type { Metadata, Viewport } from "next"
import { RootShell } from "@/lib/shell"
import { dict } from "@/lib/dictionaries"
import { alternatesFor, siteMetadata } from "@/lib/seo"

const t = dict("pt")

export const metadata: Metadata = {
  ...siteMetadata("pt", t.meta.title, t.meta.description),
  alternates: alternatesFor("home", "pt"),
}
export const viewport: Viewport = { themeColor: "#04100a", colorScheme: "dark" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="pt">{children}</RootShell>
}
