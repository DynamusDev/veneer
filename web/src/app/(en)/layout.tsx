import type { Metadata, Viewport } from "next"
import { RootShell } from "@/lib/shell"
import { dict } from "@/lib/dictionaries"
import { alternatesFor, siteMetadata } from "@/lib/seo"

const t = dict("en")

export const metadata: Metadata = {
  ...siteMetadata("en", t.meta.title, t.meta.description),
  alternates: alternatesFor("home", "en"),
}
export const viewport: Viewport = { themeColor: "#04100a", colorScheme: "dark" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootShell locale="en">{children}</RootShell>
}
