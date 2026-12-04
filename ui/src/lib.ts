import type { FieldModel, Pagination, ResourceModel } from "./types"

/** A list response is either a plain array or an object wrapping one array. */
export function extractRows(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) return data
  if (data && typeof data === "object") {
    const arr = Object.values(data).find(Array.isArray)
    if (arr) return arr as Record<string, unknown>[]
  }
  return []
}

export function listColumns(r: ResourceModel): FieldModel[] {
  return r.fields.filter((f) => f.type !== "object" && f.type !== "array")
}

export function rowId(r: ResourceModel, row: Record<string, unknown>): string | null {
  const key = r.idParam && r.idParam in row ? r.idParam : "id" in row ? "id" : null
  return key ? String(row[key]) : null
}

/** Replace {name} placeholders with encoded values; unknown placeholders are left untouched. */
export function fillPath(path: string, vars: Record<string, string>): string {
  return path.replace(/\{([^}]+)\}/g, (m, k: string) => (k in vars ? encodeURIComponent(vars[k]) : m))
}

export function collectionUrl(r: ResourceModel, parentId?: string | null): string {
  return fillPath(r.collectionPath, r.parent && parentId ? { [r.parent.param]: parentId } : {})
}

export function itemUrl(r: ResourceModel, id: string, parentId?: string | null): string {
  const path = r.itemPath ?? ""
  const vars: Record<string, string> = {}
  if (r.parent && parentId) vars[r.parent.param] = parentId
  if (r.idParam) vars[r.idParam] = id
  else return fillPath(path, vars).replace(/\{[^}]+\}(?!.*\{)/, encodeURIComponent(id)) // unknown id param: fill the last placeholder
  return fillPath(path, vars)
}

/** Hash route of a resource's list screen. */
export function resourceHref(r: ResourceModel, parentId?: string | null): string {
  return r.parent && parentId ? `#/${r.parent.name}/${encodeURIComponent(parentId)}/${r.name}` : `#/${r.name}`
}

export interface Route {
  res: ResourceModel | null
  parentId: string | null
  sub: string | null // undefined path part: list; "new"; or an item id
}

/**
 * #/items            -> list of items
 * #/items/2          -> item 2           #/items/new -> create form
 * #/items/2/comments -> comments of item 2 (nested resource), #/items/2/comments/5 etc.
 */
export function parseRoute(hash: string, resources: ResourceModel[]): Route {
  const [, a, b, c, d] = hash.split("/")
  if (a && b && c) {
    const child = resources.find((r) => r.parent?.name === a && r.name === c)
    if (child) return { res: child, parentId: decodeURIComponent(b), sub: d ? decodeURIComponent(d) : null }
  }
  const res = resources.find((r) => !r.parent && r.name === a) ?? null
  return { res, parentId: null, sub: res && b ? decodeURIComponent(b) : null }
}

/** Validation error codes; the UI translates them. */
export type FieldError = "required" | "number" | "integer" | "invalid_json"

/** Turn raw form values (strings / booleans) into a typed JSON body. Returns errors per field. */
export function buildBody(
  fields: FieldModel[],
  raw: Record<string, string | boolean>,
): { body: Record<string, unknown>; errors: Record<string, FieldError> } {
  const body: Record<string, unknown> = {}
  const errors: Record<string, FieldError> = {}
  for (const f of fields) {
    const v = raw[f.name]
    if (f.type === "boolean") {
      body[f.name] = v === true
      continue
    }
    const text = typeof v === "string" ? v.trim() : ""
    if (text === "") {
      if (f.required && !f.nullable) errors[f.name] = "required"
      else if (f.nullable) body[f.name] = null
      continue
    }
    if (f.type === "integer" || f.type === "number") {
      const n = Number(text)
      if (!Number.isFinite(n) || (f.type === "integer" && !Number.isInteger(n))) errors[f.name] = f.type === "integer" ? "integer" : "number"
      else body[f.name] = n
    } else if (f.type === "object" || f.type === "array" || f.type === "unknown") {
      try { body[f.name] = JSON.parse(text) } catch { errors[f.name] = "invalid_json" }
    } else {
      body[f.name] = text
    }
  }
  return { body, errors }
}

/** Initial form values from an existing row. */
export function toRaw(fields: FieldModel[], row: Record<string, unknown> | null): Record<string, string | boolean> {
  const out: Record<string, string | boolean> = {}
  for (const f of fields) {
    const v = row?.[f.name]
    if (f.type === "boolean") out[f.name] = v === true
    else if (v === null || v === undefined) out[f.name] = ""
    else out[f.name] = typeof v === "object" ? JSON.stringify(v) : String(v)
  }
  return out
}

/** Case-insensitive match of `q` against the visible columns. */
export function filterRows(rows: Record<string, unknown>[], cols: FieldModel[], q: string): Record<string, unknown>[] {
  const needle = q.trim().toLowerCase()
  if (!needle) return rows
  return rows.filter((r) => cols.some((c) => String(r[c.name] ?? "").toLowerCase().includes(needle)))
}

/** Stable sort; numbers compare numerically, everything else as text. Nulls go last. */
export function sortRows(rows: Record<string, unknown>[], col: FieldModel | null, dir: 1 | -1): Record<string, unknown>[] {
  if (!col) return rows
  const num = col.type === "integer" || col.type === "number"
  return rows
    .map((r, i) => [r, i] as const)
    .sort(([a, ia], [b, ib]) => {
      const x = a[col.name], y = b[col.name]
      if (x == null && y == null) return ia - ib
      if (x == null) return 1
      if (y == null) return -1
      const c = num ? Number(x) - Number(y) : String(x).localeCompare(String(y))
      return c === 0 ? ia - ib : c * dir
    })
    .map(([r]) => r)
}

export function paginate<T>(rows: T[], page: number, size: number): { items: T[]; pages: number; page: number } {
  const pages = Math.max(1, Math.ceil(rows.length / size))
  const p = Math.min(Math.max(1, page), pages)
  return { items: rows.slice((p - 1) * size, p * size), pages, page: p }
}

/** Rows per request: the API default, never above its declared maximum; 20 when it declares neither. */
export function pageSize(p: Pagination): number {
  const d = p.defaultSize ?? 20
  return p.maxSize ? Math.min(d, p.maxSize) : d
}

/** Query string (without "?") that asks for the zero-based `pageIndex`-th page. */
export function pageQuery(p: Pagination, pageIndex: number, size: number): string {
  const cursor = p.style === "offset" ? pageIndex * size : p.base + pageIndex
  return `${encodeURIComponent(p.sizeParam)}=${size}&${encodeURIComponent(p.cursorParam)}=${cursor}`
}

const TOTAL_KEYS = ["total", "count", "total_count", "totalCount", "total_items", "totalItems"]

/** Total number of rows when a wrapper object reports one; null otherwise. */
export function extractTotal(data: unknown): number | null {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null
  const o = data as Record<string, unknown>
  for (const k of TOTAL_KEYS) if (typeof o[k] === "number" && Number.isFinite(o[k])) return o[k] as number
  return null
}

/** URL of the list request: collection path + page window + server-side search, when the API declares them. */
export function listUrl(
  r: ResourceModel,
  parentId: string | null | undefined,
  o: { pageIndex: number; size: number; search: string },
): string {
  const parts: string[] = []
  if (r.pagination) parts.push(pageQuery(r.pagination, o.pageIndex, o.size))
  const q = o.search.trim()
  if (r.search && q) parts.push(`${encodeURIComponent(r.search.param)}=${encodeURIComponent(q)}`)
  return collectionUrl(r, parentId) + (parts.length ? `?${parts.join("&")}` : "")
}
