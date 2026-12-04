// Test the PACKED package, not the source: npm pack -> clean project -> plain Node ESM.
import { execFileSync } from "node:child_process"
import { mkdtempSync, readFileSync, writeFileSync, readdirSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const pkgDir = join(dirname(fileURLToPath(import.meta.url)), "..")
const fixtures = join(pkgDir, "..", "fixtures")
const work = mkdtempSync(join(tmpdir(), "veneer-smoke-"))
const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] })

const tgz = run("npm", ["pack", "--pack-destination", work, "--silent"], pkgDir).trim().split("\n").at(-1)
console.log("packed:", tgz)
console.log("tarball contents ok:", run("tar", ["tzf", join(work, tgz)], work).includes("package/static/index.html"))
writeFileSync(join(work, "package.json"), JSON.stringify({ name: "smoke", private: true, type: "module" }))
run("npm", ["install", "--silent", "--no-audit", "--no-fund", join(work, tgz), "express"], work)

writeFileSync(join(work, "check.mjs"), `
import express from "express"
import { readFileSync } from "node:fs"
import http from "node:http"
import { veneer } from "veneerkit"

const spec = JSON.parse(readFileSync(${JSON.stringify(join(fixtures, "fastapi_real.json"))}, "utf8"))
const golden = JSON.parse(readFileSync(${JSON.stringify(join(fixtures, "golden", "fastapi_real.model.json"))}, "utf8"))
const app = express()
app.use("/app", veneer({ spec }))
const themed = express()
themed.use("/app", veneer({ spec, theme: { name: "Acme Orders", accent: "#0AF", icon: "https://cdn.example.com/i.png" } }))
const themedServer = themed.listen(0)
let badTheme = ""
try { veneer({ spec, theme: { logo: "//evil.example/x.png" } }) } catch (e) { badTheme = e.name }
const gated = express()
gated.use("/app", veneer({ spec, auth: { loginUrl: "/auth/login" }, allow: { "*": ["list", "detail"] } }))
const gatedServer = gated.listen(0)
let badAuth = ""
let badAllow = ""
try { veneer({ spec, auth: { loginUrl: "http://sso.example.com/" } }) } catch (e) { badAuth = e.name }
try { veneer({ spec, allow: { items: ["destroy"] } }) } catch (e) { badAllow = e.name }
app.post("/app/x", (_req, res) => res.status(418).end())
const server = app.listen(0)
const base = "http://127.0.0.1:" + server.address().port
const failures = []
const ok = (cond, msg) => { if (!cond) failures.push(msg) }
const raw = (path, method = "GET") => new Promise((resolve, reject) => {
  const r = http.request(base + path, { method }, (res) => { let b = ""; res.on("data", (d) => (b += d)); res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: b })) })
  r.on("error", reject); r.end()
})

let r = await raw("/app")
ok(r.status === 301 && r.headers.location === "/app/", "GET /app should redirect to /app/ (got " + r.status + " " + r.headers.location + ")")
r = await raw("/app/")
ok(r.status === 200 && r.body.includes('id="root"') && r.headers["content-type"].startsWith("text/html"), "index.html served")
r = await raw("/app/_veneer.json")
const served = JSON.parse(r.body)
ok(served.theme === null, "no theme: model.theme is null")
ok(served.auth === null, "no auth: model.auth is null")
delete served.theme // the golden file covers detection only
delete served.auth
ok(r.status === 200 && deepEq(served, golden), "model equals golden")
r = await raw("/app/manifest.webmanifest")
ok(r.status === 200 && JSON.parse(r.body).short_name === "Veneer", "no theme: the generic static manifest is served")
const rawT = (path) => new Promise((resolve, reject) => http.get("http://127.0.0.1:" + themedServer.address().port + path, (res) => { let b = ""; res.on("data", (d) => (b += d)); res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: b })) }).on("error", reject))
r = await rawT("/app/manifest.webmanifest")
const mf = JSON.parse(r.body)
ok(r.status === 200 && r.headers["content-type"].startsWith("application/manifest+json") && mf.name === "Acme Orders" && mf.icons[0].src === "https://cdn.example.com/i.png", "theme: dynamic manifest")
r = await rawT("/app/_veneer.json")
ok(JSON.parse(r.body).theme.accent === "#00aaff", "theme: accent normalised in the model")
const rawG = (path) => new Promise((resolve, reject) => http.get("http://127.0.0.1:" + gatedServer.address().port + path, (res) => { let b = ""; res.on("data", (d) => (b += d)); res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body: b })) }).on("error", reject))
r = await rawG("/app/_veneer.json")
const gm = JSON.parse(r.body)
ok(gm.auth && gm.auth.loginUrl === "/auth/login", "auth: loginUrl is in the model")
ok(gm.resources.length > 0 && gm.resources.every((x) => Object.keys(x.operations).every((o) => o === "list" || o === "detail")), "allow: only list and detail remain")
ok(gm.resources.some((x) => "list" in x.operations), "allow: list is still there")
ok(badAuth === "AccessError", "an http:// loginUrl throws AccessError (got '" + badAuth + "')")
ok(badAllow === "AccessError", "an unknown operation in allow throws AccessError (got '" + badAllow + "')")
ok(badTheme === "ThemeError", "a bad theme throws ThemeError when the middleware is created (got '" + badTheme + "')")
const asset = (await raw("/app/")).body.match(/assets\\/[^"']+\\.js/)?.[0]
r = await raw("/app/" + asset)
ok(r.status === 200 && r.headers["content-type"].startsWith("text/javascript"), "asset served: " + asset)
r = await raw("/app/manifest.webmanifest")
ok(r.status === 200 && r.headers["content-type"].startsWith("application/manifest+json"), "manifest content type")
r = await raw("/app/../package.json")
ok(r.status === 404, "traversal blocked (got " + r.status + ")")
r = await raw("/app/%2e%2e/package.json")
ok(r.status === 404, "encoded traversal blocked (got " + r.status + ")")
r = await raw("/app/nope.js")
ok(r.status === 404, "missing file is 404")
r = await raw("/app/_veneer.json", "HEAD")
ok(r.status === 200 && r.body === "", "HEAD has no body")
r = await raw("/app/x", "POST")
ok(r.status === 418, "non-GET falls through to the next handler")

function deepEq(a, b) { return JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b)) }
function sortKeys(v) { return Array.isArray(v) ? v.map(sortKeys) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])])) : v }

server.close()
themedServer.close()
gatedServer.close()
if (failures.length) { console.error("FAIL:\\n- " + failures.join("\\n- ")); process.exit(1) }
console.log("smoke ok (plain Node " + process.version + ", ESM, express)")
`)
console.log(run("node", ["check.mjs"], work).trim())
