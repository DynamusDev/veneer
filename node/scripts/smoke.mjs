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
import { veneer } from "veneer"

const spec = JSON.parse(readFileSync(${JSON.stringify(join(fixtures, "fastapi_real.json"))}, "utf8"))
const golden = JSON.parse(readFileSync(${JSON.stringify(join(fixtures, "golden", "fastapi_real.model.json"))}, "utf8"))
const app = express()
app.use("/app", veneer({ spec }))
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
ok(r.status === 200 && deepEq(JSON.parse(r.body), golden), "model equals golden")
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
if (failures.length) { console.error("FAIL:\\n- " + failures.join("\\n- ")); process.exit(1) }
console.log("smoke ok (plain Node " + process.version + ", ESM, express)")
`)
console.log(run("node", ["check.mjs"], work).trim())
