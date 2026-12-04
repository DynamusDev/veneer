import { describe, expect, it } from "vitest"
import { buildBody, collectionUrl, listUrl, extractTotal, pageQuery, pageSize, extractRows, fillPath, filterRows, itemUrl, paginate, parseRoute, resourceHref, sortRows, toRaw } from "./lib"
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

describe("list helpers", () => {
  const cols = [f({ name: "name" }), f({ name: "n", type: "integer" })]
  const rows = [{ name: "b", n: 10 }, { name: "A", n: 2 }, { name: "c", n: null }]
  it("filters case-insensitively across columns", () => {
    expect(filterRows(rows, cols, " a ")).toEqual([{ name: "A", n: 2 }])
    expect(filterRows(rows, cols, "10")).toEqual([{ name: "b", n: 10 }])
    expect(filterRows(rows, cols, "")).toBe(rows)
  })
  it("sorts numbers numerically, text as text, nulls last, both directions", () => {
    expect(sortRows(rows, cols[1], 1).map((r) => r.n)).toEqual([2, 10, null])
    expect(sortRows(rows, cols[1], -1).map((r) => r.n)).toEqual([10, 2, null])
    expect(sortRows(rows, cols[0], 1).map((r) => r.name)).toEqual(["A", "b", "c"])
    expect(sortRows(rows, null, 1)).toBe(rows)
  })
  it("paginates and clamps the page", () => {
    const r = Array.from({ length: 45 }, (_, i) => i)
    expect(paginate(r, 1, 20).items.length).toBe(20)
    expect(paginate(r, 3, 20)).toMatchObject({ pages: 3, page: 3 })
    expect(paginate(r, 3, 20).items.length).toBe(5)
    expect(paginate(r, 99, 20).page).toBe(3)
    expect(paginate([], 1, 20)).toEqual({ items: [], pages: 1, page: 1 })
  })
})

describe("nested routes", () => {
  const base = { fields: [], formFields: [], operations: {}, pagination: null, search: null }
  const items = { ...base, name: "items", parent: null, collectionPath: "/items", itemPath: "/items/{item_id}", idParam: "item_id" } as ResourceModel
  const comments = { ...base, name: "comments", parent: { name: "items", param: "item_id" }, collectionPath: "/items/{item_id}/comments", itemPath: "/items/{item_id}/comments/{comment_id}", idParam: "comment_id" } as ResourceModel
  const topComments = { ...base, name: "comments", parent: null, collectionPath: "/comments", itemPath: "/comments/{id}", idParam: "id" } as ResourceModel
  const all = [items, comments, topComments]

  it("fills placeholders with encoded values and leaves unknown ones", () => {
    expect(fillPath("/a/{x}/b/{y}", { x: "1/2" })).toBe("/a/1%2F2/b/{y}")
  })
  it("builds nested urls", () => {
    expect(collectionUrl(comments, "7")).toBe("/items/7/comments")
    expect(itemUrl(comments, "5", "7")).toBe("/items/7/comments/5")
    expect(itemUrl(items, "7")).toBe("/items/7")
    expect(resourceHref(comments, "7")).toBe("#/items/7/comments")
    expect(resourceHref(items)).toBe("#/items")
  })
  it("parses routes and tells a nested resource from a top-level one with the same name", () => {
    expect(parseRoute("/items", all)).toMatchObject({ res: items, parentId: null, sub: null })
    expect(parseRoute("/items/7", all)).toMatchObject({ res: items, sub: "7" })
    expect(parseRoute("/items/7/comments", all)).toMatchObject({ res: comments, parentId: "7", sub: null })
    expect(parseRoute("/items/7/comments/new", all)).toMatchObject({ res: comments, parentId: "7", sub: "new" })
    expect(parseRoute("/items/a%2Fb/comments/5", all)).toMatchObject({ res: comments, parentId: "a/b", sub: "5" })
    expect(parseRoute("/comments", all)).toMatchObject({ res: topComments, parentId: null })
    expect(parseRoute("/items/7/nope", all)).toMatchObject({ res: items, sub: "7" })
    expect(parseRoute("/", all).res).toBeNull()
  })
})

describe("server-side pagination helpers", () => {
  const offset = { style: "offset", sizeParam: "limit", cursorParam: "offset", base: 0, defaultSize: 20, maxSize: 100 } as const
  const page1 = { style: "page", sizeParam: "per_page", cursorParam: "page", base: 1, defaultSize: null, maxSize: null } as const
  const page0 = { ...page1, base: 0 } as const

  it("asks for the right window", () => {
    expect(pageQuery(offset, 0, 20)).toBe("limit=20&offset=0")
    expect(pageQuery(offset, 2, 20)).toBe("limit=20&offset=40")
    expect(pageQuery(page1, 0, 20)).toBe("per_page=20&page=1")
    expect(pageQuery(page1, 2, 20)).toBe("per_page=20&page=3")
    expect(pageQuery(page0, 2, 20)).toBe("per_page=20&page=2")
  })
  it("picks a page size within the declared limits", () => {
    expect(pageSize(offset)).toBe(20)
    expect(pageSize({ ...offset, defaultSize: 500 })).toBe(100)
    expect(pageSize(page1)).toBe(20)
    expect(pageSize({ ...offset, defaultSize: null, maxSize: 10 })).toBe(10)
  })
  it("reads a total from wrapper objects only", () => {
    expect(extractTotal({ total: 45, items: [] })).toBe(45)
    expect(extractTotal({ totalCount: 7 })).toBe(7)
    expect(extractTotal({ total: "45" })).toBeNull()
    expect(extractTotal([1, 2])).toBeNull()
    expect(extractTotal(null)).toBeNull()
  })
})

describe("listUrl", () => {
  const pg = { style: "offset", sizeParam: "limit", cursorParam: "offset", base: 0, defaultSize: 20, maxSize: null } as const
  const r = (o: Partial<ResourceModel>) => ({ name: "items", parent: null, pagination: null, search: null, collectionPath: "/items", itemPath: null, idParam: null, operations: {}, fields: [], formFields: [], ...o }) as ResourceModel
  it("is the plain collection path when the API declares neither", () => {
    expect(listUrl(r({}), null, { pageIndex: 3, size: 20, search: "x" })).toBe("/items")
  })
  it("adds the page window and the encoded search term", () => {
    expect(listUrl(r({ pagination: pg, search: { param: "q" } }), null, { pageIndex: 1, size: 20, search: " a&b c " })).toBe("/items?limit=20&offset=20&q=a%26b%20c")
    expect(listUrl(r({ search: { param: "search" } }), null, { pageIndex: 0, size: 0, search: "milk" })).toBe("/items?search=milk")
  })
  it("omits an empty search and works for nested resources", () => {
    expect(listUrl(r({ pagination: pg, search: { param: "q" } }), null, { pageIndex: 0, size: 20, search: "  " })).toBe("/items?limit=20&offset=0")
    const child = r({ name: "comments", parent: { name: "items", param: "item_id" }, collectionPath: "/items/{item_id}/comments", search: { param: "q" } })
    expect(listUrl(child, "7", { pageIndex: 0, size: 0, search: "x" })).toBe("/items/7/comments?q=x")
  })
})
