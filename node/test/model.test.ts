import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { detectResources, loadSpec, SpecError } from "../src/model.js"

const FIX = join(import.meta.dirname, "..", "..", "fixtures")
const names = readdirSync(FIX).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))

describe("golden conformance with the Python implementation", () => {
  it("found the fixtures", () => expect(names.length).toBeGreaterThanOrEqual(3))
  for (const name of names) {
    it(`${name} produces the exact same model`, () => {
      const spec = loadSpec(JSON.parse(readFileSync(join(FIX, `${name}.json`), "utf8")))
      const got = detectResources(spec, String(spec.info?.title ?? ""))
      const want = JSON.parse(readFileSync(join(FIX, "golden", `${name}.model.json`), "utf8"))
      expect(JSON.parse(JSON.stringify(got))).toEqual(want)
    })
  }
})

describe("loadSpec", () => {
  it("rejects bad specs and remote refs", () => {
    expect(() => loadSpec({})).toThrow(SpecError)
    expect(() => loadSpec({ openapi: "2.0", paths: {} })).toThrow(SpecError)
    expect(() => loadSpec({ openapi: "3.1.0" })).toThrow(SpecError)
    expect(() => loadSpec({ openapi: "3.1.0", paths: { "/x": { get: { responses: { 200: { $ref: "http://evil/x" } } } } } })).toThrow(SpecError)
  })
  it("cuts recursive refs", () => {
    const s = loadSpec(JSON.parse(readFileSync(join(FIX, "fastapi_items.json"), "utf8")))
    expect(s.components.schemas.Item.properties.parent.properties.parent).toEqual({ "x-veneer-recursive": "#/components/schemas/Item" })
  })
})
