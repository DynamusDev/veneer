export type Locale = "en" | "pt"
export const LOCALES: Locale[] = ["en", "pt"]
export const HTML_LANG: Record<Locale, string> = { en: "en", pt: "pt-BR" }
export const OG_LOCALE: Record<Locale, string> = { en: "en_US", pt: "pt_BR" }

/** English keeps the original URLs; Portuguese lives under /pt. */
export const paths = {
  home: { en: "/", pt: "/pt" },
  guide: { en: "/guides/ui-from-openapi", pt: "/pt/guides/ui-from-openapi" },
  playground: { en: "/playground", pt: "/pt/playground" },
} as const
export type PageKey = keyof typeof paths

export const otherLocale = (l: Locale): Locale => (l === "en" ? "pt" : "en")
