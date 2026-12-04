import { existsSync, readFileSync, statSync } from "node:fs"
import type { IncomingMessage, ServerResponse } from "node:http"
import { dirname, extname, join, normalize, resolve as resolvePath, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { detectResources, loadSpec, type AppModel } from "./model.js"
import { applyAllow, validateAllow, validateAuth, type Allow, type Auth } from "./access.js"
import { manifestFor, validateTheme, type Theme } from "./theme.js"

export interface VeneerOptions {
  /** OpenAPI document (3.0 / 3.1), or a function returning it (called on every model request). */
  spec: object | (() => object | Promise<object>)
  /**
   * White-label the app for the people who use it (all keys optional): name, accent (hex), logo and icon
   * (https URL, /path, ./path or base64 image data: URI). `icon` should be a 512x512 PNG; without it the
   * installed app shows the generic Veneer icon. Throws ThemeError right away if a value is not allowed.
   */
  theme?: Theme
  /**
   * Send people to your own login instead of a token field: `{ loginUrl: "/auth/login" }`. The browser goes to
   * `<loginUrl>?return=<app url>&state=<random>`; redirect back to `<return>#access_token=<token>&state=<same state>`.
   */
  auth?: Auth
  /**
   * Hide screens and buttons for operations that are not listed, e.g. `{ "*": ["list", "detail"], items: ["list", "detail", "update"] }`.
   * NOT authorization: your API must enforce permissions itself. Every API call from the UI also carries
   * `X-Veneer-Action: <resource>.<operation>` so your backend can tell UI edits apart in its audit log.
   */
  allow?: Allow
}

type Next = (err?: unknown) => void

const STATIC_DIR = resolvePath(dirname(fileURLToPath(import.meta.url)), "..", "static")

const MIME: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
}

/**
 * Connect/Express-style middleware. Mount it where you want the UI:
 *   app.use("/app", veneer({ spec }))
 * The path under the mount is read from req.url; req.originalUrl (Express) is used for the
 * trailing-slash redirect so relative asset URLs resolve.
 */
export function veneer(opts: VeneerOptions) {
  if (!existsSync(join(STATIC_DIR, "index.html"))) {
    throw new Error("Veneer UI bundle is missing from this install (static/index.html).")
  }
  const theme = validateTheme(opts.theme)
  const auth = validateAuth(opts.auth)
  const allow = validateAllow(opts.allow)
  let cached: AppModel | null = null
  const getModel = async (): Promise<AppModel> => {
    if (cached && typeof opts.spec !== "function") return cached
    const raw = typeof opts.spec === "function" ? await opts.spec() : opts.spec
    const spec = loadSpec(raw)
    const model = applyAllow({ ...detectResources(spec, String(spec.info?.title ?? "")), theme, auth }, allow)
    if (typeof opts.spec !== "function") cached = model
    return model
  }

  return async function veneerMiddleware(req: IncomingMessage & { originalUrl?: string }, res: ServerResponse, next?: Next) {
    const miss = () => (next ? next() : send(res, 404, "text/plain", "not found"))
    try {
      if (req.method !== "GET" && req.method !== "HEAD") return miss()
      const url = new URL(req.url ?? "/", "http://x")
      const original = new URL(req.originalUrl ?? req.url ?? "/", "http://x")

      if (url.pathname === "/" && !original.pathname.endsWith("/")) {
        res.statusCode = 301
        res.setHeader("Location", original.pathname + "/" + original.search)
        return void res.end()
      }
      if (url.pathname === "/_veneer.json") {
        return send(res, 200, "application/json", JSON.stringify(await getModel()), { "Cache-Control": "no-store" }, req.method === "HEAD")
      }
      if (theme && url.pathname === "/manifest.webmanifest") {
        const title = (await getModel()).title
        return send(res, 200, "application/manifest+json", JSON.stringify(manifestFor(theme, title)), { "Cache-Control": "no-store" }, req.method === "HEAD")
      }
      let rel: string
      try {
        rel = decodeURIComponent(url.pathname)
      } catch {
        return miss()
      }
      const file = normalize(join(STATIC_DIR, rel === "/" ? "index.html" : rel))
      if (file !== STATIC_DIR && !file.startsWith(STATIC_DIR + sep)) return miss()
      if (!existsSync(file) || !statSync(file).isFile()) return miss()
      send(res, 200, MIME[extname(file)] ?? "application/octet-stream", readFileSync(file), {}, req.method === "HEAD")
    } catch (err) {
      if (next) return next(err)
      send(res, 500, "text/plain", "internal error")
    }
  }
}

function send(res: ServerResponse, status: number, type: string, body: string | Buffer, extra: Record<string, string> = {}, head = false) {
  const buf = typeof body === "string" ? Buffer.from(body) : body
  res.statusCode = status
  res.setHeader("Content-Type", type)
  res.setHeader("Content-Length", buf.length)
  for (const [k, v] of Object.entries(extra)) res.setHeader(k, v)
  res.end(head ? undefined : buf)
}
