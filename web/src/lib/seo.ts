import type { Metadata } from "next"
import { HTML_LANG, OG_LOCALE, paths, type Locale, type PageKey } from "./i18n"
import { INDEXABLE, SITE_NAME, SITE_URL } from "./site"

/** canonical + hreflang alternates for a page that exists in every language. */
export function alternatesFor(page: PageKey, locale: Locale): Metadata["alternates"] {
  return {
    canonical: paths[page][locale],
    languages: { [HTML_LANG.en]: paths[page].en, [HTML_LANG.pt]: paths[page].pt, "x-default": paths[page].en },
  }
}

export function robotsFor(): Metadata["robots"] {
  return INDEXABLE
    ? { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } }
    : { index: false, follow: false }
}

/** Site-wide metadata for a language's root layout. */
export function siteMetadata(locale: Locale, title: string, description: string): Metadata {
  return {
    metadataBase: new URL(SITE_URL || "http://localhost:3000"),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    robots: robotsFor(),
    openGraph: { type: "website", siteName: SITE_NAME, title, description, locale: OG_LOCALE[locale] },
    twitter: { card: "summary_large_image", title, description },
  }
}
