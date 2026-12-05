import { dict } from "./dictionaries"
import { HTML_LANG, type Locale } from "./i18n"
import { REPO_URL, SITE_NAME, SITE_URL } from "./site"

/** Structured data for the home page. Only facts that are on the page; no price, rating or availability is claimed. */
export function jsonLd(locale: Locale) {
  const t = dict(locale)
  const url = SITE_URL ? `${SITE_URL}${locale === "en" ? "/" : "/pt"}` : undefined
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": `${url ?? ""}#website`, name: SITE_NAME, url, inLanguage: HTML_LANG[locale] },
      {
        "@type": "SoftwareApplication",
        "@id": `${url ?? ""}#software`,
        name: SITE_NAME,
        description: t.meta.description,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Any",
        license: "https://opensource.org/licenses/MIT",
        isAccessibleForFree: true,
        sameAs: [REPO_URL],
        inLanguage: HTML_LANG[locale],
        url,
      },
      {
        "@type": "FAQPage",
        inLanguage: HTML_LANG[locale],
        mainEntity: t.faq.items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  }
}

/** JSON for a <script type="application/ld+json">; "<" is escaped so content can never close the tag. */
export const jsonLdString = (locale: Locale) => JSON.stringify(jsonLd(locale)).replace(/</g, "\\u003c")
