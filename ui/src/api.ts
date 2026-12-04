const KEY = "veneer.token"

export const token = {
  get: () => sessionStorage.getItem(KEY),
  set: (t: string) => sessionStorage.setItem(KEY, t),
  clear: () => sessionStorage.removeItem(KEY),
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

/** `action` (e.g. "items.update") goes out as X-Veneer-Action so a backend can tell UI edits apart in its audit log. */
export async function api<T = unknown>(method: string, path: string, body?: unknown, action?: string): Promise<T> {
  const headers: Record<string, string> = {}
  if (action) headers["X-Veneer-Action"] = encodeURIComponent(action)
  const t = token.get()
  if (t) headers.Authorization = `Bearer ${t}`
  if (body !== undefined) headers["Content-Type"] = "application/json"
  const res = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
  if (!res.ok) {
    let msg = `${res.status} ${res.statusText}`
    try {
      const j = await res.json()
      if (typeof j?.detail === "string") msg = j.detail
      else if (Array.isArray(j?.detail)) msg = j.detail.map((d: { loc?: unknown[]; msg?: string }) => `${(d.loc ?? []).slice(1).join(".")}: ${d.msg}`).join("; ")
    } catch { /* non-JSON error body */ }
    throw new ApiError(res.status, msg)
  }
  if (res.status === 204) return undefined as T
  return (await res.json()) as T
}
