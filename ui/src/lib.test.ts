import { describe, expect, it } from "vitest"
import { buildBody, extractRows, itemUrl, toRaw } from "./lib"
import type { FieldModel, ResourceModel } from "./types"

const f = (o: Partial<FieldModel> & { name: string }): FieldModel => ({
  type: "string", required: false, nullable: false, readOnly: false, format: null, enum: null, ...o,
})

describe("extractRows", () => {
  it("accepts plain arrays and wrapped arrays", () => {
    expect(extractRows([{ a: 1 }])).toEqual([{ a: 1 }])
    expect(extractRows({ total: 1, items: [{ a: 1 }] })).toEqual([{ a: 1 }])
    expect(extractRows({ total: 0 })).toEqual([])
    expect(extractRows(null)).toEqual([])
  })
})

describe("buildBody", () => {
  const fields = [
    f({ name: "name", required: true }),
    f({ name: "note", nullable: true }),
    f({ name: "price", type: "number", nullable: true }),
    f({ name: "count", type: "integer", required: true }),
    f({ name: "live", type: "boolean" }),
  ]
  it("types values and nulls empty nullable fields", () => {
    const { body, errors } = buildBody(fields, { name: " A ", note: "", price: "9.5", count: "3", live: true })
    expect(errors).toEqual({})
    expect(body).toEqual({ name: "A", note: null, price: 9.5, count: 3, live: true })
  })
  it("reports required and invalid numbers", () => {
    const { errors } = buildBody(fields, { name: "", note: "", price: "x", count: "1.5", live: false })
    expect(errors).toEqual({ name: "Required", price: "Number", count: "Whole number" })
  })
  it("omits empty optional non-nullable fields", () => {
    const { body } = buildBody([f({ name: "tag" })], { tag: "" })
    expect(body).toEqual({})
  })
})

describe("helpers", () => {
  it("builds item urls with encoding", () => {
    const r = { itemPath: "/items/{item_id}" } as ResourceModel
    expect(itemUrl(r, "a/b")).toBe("/items/a%2Fb")
  })
  it("toRaw handles null and booleans", () => {
    expect(toRaw([f({ name: "a", nullable: true }), f({ name: "b", type: "boolean" })], { a: null, b: true })).toEqual({ a: "", b: true })
  })
})
