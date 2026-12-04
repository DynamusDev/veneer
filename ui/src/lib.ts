import type { FieldModel, ResourceModel } from "./types"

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

export function itemUrl(r: ResourceModel, id: string): string {
  return (r.itemPath ?? "").replace(/\{[^}]+\}/, encodeURIComponent(id))
}

/** Turn raw form values (strings / booleans) into a typed JSON body. Returns errors per field. */
export function buildBody(
  fields: FieldModel[],
  raw: Record<string, string | boolean>,
): { body: Record<string, unknown>; errors: Record<string, string> } {
  const body: Record<string, unknown> = {}
  const errors: Record<string, string> = {}
  for (const f of fields) {
    const v = raw[f.name]
    if (f.type === "boolean") {
      body[f.name] = v === true
      continue
    }
    const text = typeof v === "string" ? v.trim() : ""
    if (text === "") {
      if (f.required && !f.nullable) errors[f.name] = "Required"
      else if (f.nullable) body[f.name] = null
      continue
    }
    if (f.type === "integer" || f.type === "number") {
      const n = Number(text)
      if (!Number.isFinite(n) || (f.type === "integer" && !Number.isInteger(n))) errors[f.name] = f.type === "integer" ? "Whole number" : "Number"
      else body[f.name] = n
    } else if (f.type === "object" || f.type === "array" || f.type === "unknown") {
      try { body[f.name] = JSON.parse(text) } catch { errors[f.name] = "Invalid JSON" }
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
