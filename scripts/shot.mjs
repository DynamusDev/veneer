// Screenshot of a running Veneer UI with headless Chrome over the DevTools protocol (macOS path by default).
// Usage: node scripts/shot.mjs <url> <out.jpg> [--token demo-token] [--lang en] [--size 1280x732]
// Logs in by seeding the session token, so it never needs a password; use it with demo data only.
import { spawn } from "node:child_process"
import { writeFileSync } from "node:fs"

const args = process.argv.slice(2)
const [url, out] = args
const opt = (name, d) => (args.includes(name) ? args[args.indexOf(name) + 1] : d)
if (!url || !out) { console.error("usage: node scripts/shot.mjs <url> <out.jpg> [--token T] [--lang en] [--size 1280x732]"); process.exit(1) }
const [W, H] = opt("--size", "1280x732").split("x").map(Number)
const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
const port = 9333
const profile = `/tmp/veneer-shot-profile-${process.pid}`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const child = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--hide-scrollbars", "--no-first-run", "--disable-gpu", "about:blank"], { stdio: "ignore" })
try {
  let target
  for (let i = 0; i < 50 && !target; i++) {
    await sleep(200)
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find((t) => t.type === "page") } catch { /* not up yet */ }
  }
  if (!target) throw new Error("Chrome did not start")
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  let id = 0
  const pending = new Map()
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending.has(d.id)) { pending.get(d.id)(d); pending.delete(d.id) } }
  const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })) })

  await send("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false })
  await send("Page.navigate", { url })
  await sleep(1200)
  const seed = `sessionStorage.setItem("veneer.token", ${JSON.stringify(opt("--token", "demo-token"))}); localStorage.setItem("veneer.lang", ${JSON.stringify(opt("--lang", "en"))}); location.hash = "#/items"; location.reload()`
  await send("Runtime.evaluate", { expression: seed })
  await sleep(2000)
  const shot = await send("Page.captureScreenshot", { format: "jpeg", quality: 82 })
  writeFileSync(out, Buffer.from(shot.result.data, "base64"))
  console.log(`saved ${out} (${W}x${H})`)
  ws.close()
} finally {
  child.kill()
}
