/** Public site URL, set per environment (no domain exists yet, so nothing is hard-coded). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "")

/** Search engines may index only the configured production site, never previews or local builds. */
export const INDEXABLE = SITE_URL !== "" && (process.env.VERCEL_ENV === undefined || process.env.VERCEL_ENV === "production")

export const SITE_NAME = "Veneer"
export const TITLE = "Veneer: generate a web app (PWA) from your OpenAPI backend"
export const DESCRIPTION =
  "Veneer reads your OpenAPI contract and serves an installable web app with lists, forms and login. For FastAPI and Node backends, no frontend team needed."
