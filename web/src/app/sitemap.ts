import type { MetadataRoute } from "next"
import { INDEXABLE, SITE_URL } from "@/lib/site"

// Only public, indexable pages. /design-system is internal and /api/* are not pages.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return []
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/guides/ui-from-openapi`, lastModified: "2026-12-04", changeFrequency: "monthly", priority: 0.8 },
  ]
}
