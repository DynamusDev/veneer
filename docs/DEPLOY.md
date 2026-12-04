# Deploying the landing page (web/) — prepared, not executed

Nothing here has been run. Creating the Vercel project, the domain and the production database settings need the founder's explicit approval.

## Languages

The site is bilingual: English at `/` and Brazilian Portuguese under `/pt` (home and the guide). Each language has its own root layout (`web/src/app/(en)`, `(pt)`) so `<html lang>` is static and correct. All copy lives in `web/src/lib/dictionaries.ts` and `web/src/lib/guide.tsx`; paths in `web/src/lib/i18n.ts`. Every page declares canonical + hreflang (`en`, `pt-BR`, `x-default`) and the sitemap lists the alternates. The generated product UI (`ui/`) is bilingual too: strings in `ui/src/i18n.ts` (English, Brazilian Portuguese), language chosen from the saved choice, then the browser language, then English, with a switch in its header. Resource and field names come from the API and are not translated. Adding a language means adding one dictionary; a test fails if any key is missing.

## 1. Domain first (SEO depends on it)
Pick the domain, then set `NEXT_PUBLIC_SITE_URL=https://<domain>` (no trailing slash) for the **Production** environment only. Until it is set, the site serves `noindex` and `robots.txt` disallows everything; Preview deployments never become indexable either. Canonical, sitemap, Open Graph URLs and JSON-LD all derive from this one variable.

## 2. Vercel project settings
- Root directory: `web`
- Node.js version: 22.x (also in `web/.nvmrc` and `engines`)
- Install: default (`npm install`; `postinstall` runs `prisma generate`, which needs no database)
- Build: default (`next build`)
- Environment variables (Production, and Preview if you want a preview database):
  - `DATABASE_URL` — Postgres (Neon). Never commit it.
  - `NEXT_PUBLIC_SITE_URL` — Production only.

## 3. Database migration (separate from the build)
```bash
cd web && nvm use && npm run db:migrate     # prisma migrate deploy, uses DIRECT_URL or DATABASE_URL from .env.local
```
Run it deliberately before the first deploy and after each new migration. It is not part of the build, so a deploy cannot change the schema by accident.

## 4. After the first production deploy
1. `https://<domain>/robots.txt` shows `Allow: /` and the sitemap line; `/sitemap.xml` lists `/`.
2. View source: one `<h1>`, canonical equals the domain, `og:image` returns 200.
3. Submit the sitemap in Google Search Console and Bing Webmaster Tools (needs the founder's accounts and domain verification).
4. Test one waitlist signup with a throwaway address and delete it from the table.
5. Check rich results: https://search.google.com/test/rich-results (FAQPage and SoftwareApplication).

## What is and is not claimed
Structured data contains only facts visible on the page. No price, rating, review or availability is declared. Do not add them until they are true.
