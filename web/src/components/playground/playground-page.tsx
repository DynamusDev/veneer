import Link from "next/link"
import type { Metadata } from "next"
import { Nav } from "@/components/landing/nav"
import { Playground } from "./playground"
import { dict } from "@/lib/dictionaries"
import { OG_LOCALE, paths, type Locale } from "@/lib/i18n"
import { alternatesFor, robotsFor } from "@/lib/seo"

export function playgroundMetadata(locale: Locale): Metadata {
  const t = dict(locale).playground
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: alternatesFor("playground", locale),
    robots: robotsFor(),
    openGraph: { type: "website", title: t.metaTitle, description: t.metaDescription, url: paths.playground[locale], locale: OG_LOCALE[locale] },
  }
}

export function PlaygroundPage({ locale }: { locale: Locale }) {
  const d = dict(locale)
  const t = d.playground
  return (
    <div className="bg-[radial-gradient(1200px_600px_at_70%_-10%,oklch(0.3_0.08_160),transparent_60%)]">
      <header>
        <Nav t={d} locale={locale} page="playground" />
      </header>
      <main className="mx-auto max-w-6xl px-6 pb-20">
        <h1 className="text-3xl font-bold tracking-tight sm:text-5xl">{t.h1}</h1>
        <p className="mt-4 mb-10 max-w-2xl text-lg text-muted-foreground">{t.lead}</p>
        <Playground t={t} signupHref={`${paths.home[locale]}#waitlist`} />
      </main>
      <footer className="mx-auto max-w-6xl border-t px-6 py-8 text-sm text-muted-foreground">
        <Link href={paths.home[locale]} className="underline underline-offset-4 hover:text-foreground">Veneer</Link>
      </footer>
    </div>
  )
}
