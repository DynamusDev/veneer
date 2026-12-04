import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { manifestFor, ThemeError, validateTheme } from "../src/theme.js"

const CASES = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "fixtures", "theme", "cases.json"), "utf8"))

describe("theme conformance with the Python implementation", () => {
  for (const c of CASES.valid) it(`valid: ${c.name}`, () => expect(validateTheme(c.input)).toEqual(c.expected))
  for (const c of CASES.invalid) it(`invalid: ${c.name}`, () => expect(() => validateTheme(c.input)).toThrow(ThemeError))
})

describe("manifest", () => {
  it("uses the theme name, then the API title, then a default", () => {
    expect(manifestFor({ name: "Acme Orders" }, "Demo API").name).toBe("Acme Orders")
    expect(manifestFor(null, "Demo API").name).toBe("Demo API")
    expect(manifestFor(null, "").name).toBe("App")
    expect(manifestFor({ name: "A very long product name" }).short_name).toBe("A very long ")
  })
  it("icons default to the generic set and switch to the theme icon", () => {
    expect(manifestFor(null, "x").icons.map((i) => i.src)).toEqual(["icon-192.png", "icon-512.png", "icon.svg"])
    expect(manifestFor({ icon: "https://cdn.example.com/i.png" }, "x").icons).toEqual([{ src: "https://cdn.example.com/i.png", sizes: "512x512", purpose: "any" }])
  })
})
