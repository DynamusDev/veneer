import { defineConfig } from "vite"
import preact from "@preact/preset-vite"

// Relative base so the bundle works under any mount path (default /app).
export default defineConfig({
  base: "./",
  plugins: [preact()],
  build: { outDir: "../python/src/veneer/static", emptyOutDir: true },
  server: { proxy: { "/items": "http://127.0.0.1:8000", "/app/_veneer.json": "http://127.0.0.1:8000" } },
})
