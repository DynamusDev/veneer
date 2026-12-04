// Copy the built UI (ui/dist) into every adapter that serves it.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
const src = join(root, "ui", "dist")
if (!existsSync(join(src, "index.html"))) throw new Error("ui/dist is missing; run the UI build first")
for (const dest of [join(root, "python", "src", "veneer", "static"), join(root, "node", "static")]) {
  rmSync(dest, { recursive: true, force: true })
  mkdirSync(dest, { recursive: true })
  cpSync(src, dest, { recursive: true })
  console.log("synced ->", dest.replace(root + "/", ""))
}
