import Link from "next/link"
import { Logo } from "./logo"
import { buttonVariants } from "@/components/ui/button"
import type { Dict } from "@/lib/dictionaries"
import { HTML_LANG, otherLocale, paths, type Locale, type PageKey } from "@/lib/i18n"
import { REPO_URL } from "@/lib/site"

export function Nav({ t, locale, page = "home" }: { t: Dict; locale: Locale; page?: PageKey }) {
  const other = otherLocale(locale)
  return (
    <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-6">
      <Link href={paths.home[locale]} className="flex items-center gap-2 font-semibold tracking-wide">
        <Logo className="size-6 text-primary" /> Veneer
      </Link>
      <div className="flex items-center gap-4">
        <Link
          href={paths[page][other]}
          hrefLang={HTML_LANG[other]}
          lang={HTML_LANG[other]}
          aria-label={t.nav.switchAria}
          className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
        >
          {t.nav.switchLabel}
        </Link>
        <a href={REPO_URL} rel="noopener" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">GitHub</a>
        <a href={`${paths.home[locale]}#waitlist`} className={buttonVariants({ size: "lg" })}>{t.nav.waitlist}</a>
      </div>
    </nav>
  )
}
