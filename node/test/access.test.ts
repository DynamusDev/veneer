import { readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { AccessError, applyAllow, OPS, validateAllow, validateAuth } from "../src/access.js"

const CASES = JSON.parse(readFileSync(join(import.meta.dirname, "..", "..", "fixtures", "access", "cases.json"), "utf8"))

describe("access conformance with the Python implementation", () => {
  for (const c of CASES.auth_valid) it(`valid auth: ${c.name}`, () => expect(validateAuth(c.js)).toEqual(c.expected))
  for (const c of CASES.auth_invalid) it(`invalid auth: ${c.name}`, () => expect(() => validateAuth(c.js)).toThrow(AccessError))
  for (const c of CASES.allow_valid) {
    it(`allow: ${c.name}`, () => {
      const ops = Object.fromEntries(OPS.map((o) => [o, { method: "get", path: "/x" }]))
      const model = { resources: [{ name: "items", operations: { ...ops } }, { name: "comments", operations: { ...ops } }] }
      const out = applyAllow(model, validateAllow(c.allow))
      expect(Object.fromEntries(out.resources.map((r) => [r.name, Object.keys(r.operations)]))).toEqual(c.expected)
    })
  }
  for (const c of CASES.allow_invalid) it(`invalid allow: ${c.name}`, () => expect(() => validateAllow(c.allow)).toThrow(AccessError))
})
