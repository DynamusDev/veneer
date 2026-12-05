/** Public site URL, set per environment (no domain exists yet, so nothing is hard-coded). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "").trim().replace(/\/+$/, "")

/** Search engines may index only the configured production site, never previews or local builds. */
export const INDEXABLE = SITE_URL !== "" && (process.env.VERCEL_ENV === undefined || process.env.VERCEL_ENV === "production")

export const SITE_NAME = "Veneer"

/** The public GitHub repository (MIT). */
export const REPO_URL = "https://github.com/DynamusDev/veneer"
export const LICENSE_URL = `${REPO_URL}/blob/main/LICENSE`
