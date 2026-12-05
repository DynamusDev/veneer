import Link from "next/link"
import { Nav } from "./nav"
import { Hero } from "./hero"
import { Screenshot } from "./screenshot"
import { HowItWorks } from "./how-it-works"
import { Features } from "./features"
import { Waitlist } from "./waitlist"
import { Faq } from "./faq"
import { Toaster } from "@/components/ui/sonner"
import { dict } from "@/lib/dictionaries"
import { paths, type Locale } from "@/lib/i18n"
import { jsonLdString } from "@/lib/jsonld"
import { LICENSE_URL, REPO_URL } from "@/lib/site"

export function HomePage({ locale }: { locale: Locale }) {
  const t = dict(locale)
  return (
    <div className="bg-[radial-gradient(1200px_600px_at_70%_-10%,oklch(0.3_0.08_160),transparent_60%)]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(locale) }} />
      <header>
        <Nav t={t} locale={locale} />
      </header>
      <main>
        <Hero t={t} locale={locale} />
        <Screenshot t={t} />
        <HowItWorks t={t} />
        <Features t={t} />
        <Waitlist t={t} />
        <Faq t={t} />
      </main>
      <footer className="mx-auto max-w-5xl border-t px-6 py-8 text-sm text-muted-foreground">
        <nav aria-label={t.footer.guidesAria} className="mb-3">
          <Link href={paths.guide[locale]} className="underline underline-offset-4 hover:text-foreground">{t.footer.guideLink}</Link>
          <br />
          <Link href={paths.playground[locale]} className="mt-1 inline-block underline underline-offset-4 hover:text-foreground">{t.footer.playgroundLink}</Link>
        </nav>
        <p>
          {t.footer.copyright}{" "}
          <a href={REPO_URL} rel="noopener" className="underline underline-offset-4 hover:text-foreground">GitHub</a>{" · "}
          <a href={LICENSE_URL} rel="noopener" className="underline underline-offset-4 hover:text-foreground">MIT License</a>
        </p>
      </footer>
      <Toaster />
    </div>
  )
}
