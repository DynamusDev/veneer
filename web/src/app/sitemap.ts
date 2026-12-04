import type { MetadataRoute } from "next"
import { HTML_LANG, LOCALES, paths } from "@/lib/i18n"
import { INDEXABLE, SITE_URL } from "@/lib/site"

// Only public, indexable pages. /design-system is internal and /api/* are not pages.
// Each entry lists its language alternates (hreflang), which Google reads from sitemaps too.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return []
  const entry = (page: "home" | "guide" | "playground", locale: (typeof LOCALES)[number], extra: object) => ({
    url: `${SITE_URL}${paths[page][locale]}`,
    ...extra,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [HTML_LANG[l], `${SITE_URL}${paths[page][l]}`])) },
  })
  return LOCALES.flatMap((l) => [
    entry("home", l, { changeFrequency: "monthly", priority: 1 }),
    entry("guide", l, { lastModified: "2026-12-04", changeFrequency: "monthly", priority: 0.8 }),
    entry("playground", l, { lastModified: "2026-12-04", changeFrequency: "monthly", priority: 0.7 }),
  ])
}
