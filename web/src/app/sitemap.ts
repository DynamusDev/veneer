import type { MetadataRoute } from "next"
import { INDEXABLE, SITE_URL } from "@/lib/site"

// Only public, indexable pages. /design-system is internal and /api/* are not pages.
export default function sitemap(): MetadataRoute.Sitemap {
  if (!INDEXABLE) return []
  return [{ url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 }]
}
