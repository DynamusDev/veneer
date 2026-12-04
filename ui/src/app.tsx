import { useEffect, useRef, useState } from "preact/hooks"
import { ApiError, api, token } from "./api"
import { buildBody, collectionUrl, extractRows, extractTotal, listUrl, pageSize, filterRows, itemUrl, listColumns, paginate, parseRoute, resourceHref, rowId, sortRows, toRaw } from "./lib"
import type { AppModel, ResourceModel } from "./types"

function useHash() {
  const [h, setH] = useState(location.hash.slice(1) || "/")
  useEffect(() => {
    const on = () => setH(location.hash.slice(1) || "/")
    addEventListener("hashchange", on)
    return () => removeEventListener("hashchange", on)
  }, [])
  return h
}

export function App() {
  const [model, setModel] = useState<AppModel | null>(null)
  const [error, setError] = useState("")
  const [authed, setAuthed] = useState(!!token.get())
  const hash = useHash()

  useEffect(() => {
    fetch("./_veneer.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`Could not load the app model (${r.status}).`))))
      .then(setModel)
      .catch((e) => setError(String(e.message ?? e)))
  }, [])

  if (error) return <Shell><p class="err" role="alert">{error}</p></Shell>
  if (!model) return <Shell><p class="muted">Loading…</p></Shell>
  if (!authed) return <Shell title={model.title}><Login onDone={() => setAuthed(true)} /></Shell>

  const { res, parentId, sub } = parseRoute(hash, model.resources)
  const topLevel = model.resources.filter((r) => !r.parent)
  const activeTop = res?.parent ? res.parent.name : res?.name
  const logout = () => { token.clear(); setAuthed(false) }

  return (
    <Shell title={model.title} onLogout={logout}>
      <div class="layout">
        <nav aria-label="Resources">
          {topLevel.map((r) => (
            <a key={r.name} href={`#/${r.name}`} aria-current={r.name === activeTop ? "page" : undefined}>{r.name}</a>
          ))}
        </nav>
        <section>
          {!res && <p class="muted">Pick a resource.</p>}
          {res && !sub && <List key={res.name + (parentId ?? "")} res={res} parentId={parentId} nested={model.resources.filter((r) => r.parent?.name === res.name)} onAuth={logout} />}
          {res && sub && <Form key={res.name + (parentId ?? "") + sub} res={res} parentId={parentId} id={sub === "new" ? null : sub} onAuth={logout} />}
          {model.unsupported.length > 0 && (
            <details class="muted"><summary>{model.unsupported.length} endpoint(s) not shown</summary>
              <ul>{model.unsupported.map((u) => <li key={u}><code>{u}</code></li>)}</ul>
            </details>
          )}
        </section>
      </div>
    </Shell>
  )
}

function Shell(p: { title?: string; onLogout?: () => void; children: preact.ComponentChildren }) {
  return (
    <>
      <header>
        <strong>{p.title || "Veneer"}</strong>
        {p.onLogout && <button class="ghost" onClick={p.onLogout}>Log out</button>}
      </header>
      <main>{p.children}</main>
    </>
  )
}

function Login({ onDone }: { onDone: () => void }) {
  const [v, setV] = useState("")
  return (
    <form class="card narrow" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { token.set(v.trim()); onDone() } }}>
      <h1>Sign in</h1>
      <label>API token<input type="password" value={v} onInput={(e) => setV(e.currentTarget.value)} autocomplete="off" required /></label>
      <button type="submit">Continue</button>
      <p class="muted">The token is sent as a Bearer header and kept only for this browser session.</p>
    </form>
  )
}

function useRequest(onAuth: () => void) {
  return (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { onAuth(); return "" }
    return e instanceof Error ? e.message : String(e)
  }
}

function List({ res, parentId, nested, onAuth }: { res: ResourceModel; parentId: string | null; nested: ResourceModel[]; onAuth: () => void }) {
  const [rows, setRows] = useState<Record<string, unknown>[] | null>(null)
  const [err, setErr] = useState("")
  const fail = useRequest(onAuth)
  const op = res.operations.list
  const pagination = res.pagination
  const size = pagination ? pageSize(pagination) : 0
  const [pageIndex, setPageIndex] = useState(0) // server-side pagination only
  const [total, setTotal] = useState<number | null>(null)
  const [q, setQ] = useState("") // what the user typed
  const [applied, setApplied] = useState("") // debounced value sent to an API that searches server-side
  const seq = useRef(0)
  const serverSearch = !!res.search
  useEffect(() => {
    if (!serverSearch) return
    const t = setTimeout(() => { setApplied(q); setPageIndex(0) }, 300)
    return () => clearTimeout(t)
  }, [q])
  const load = () => {
    if (!op) return
    const mine = ++seq.current
    api(op.method.toUpperCase(), listUrl(res, parentId, { pageIndex, size, search: applied }))
      .then((d) => {
        if (mine !== seq.current) return // a newer request superseded this one
        const r = extractRows(d)
        setRows(r)
        setTotal(extractTotal(d))
        if (pagination && r.length === 0 && pageIndex > 0) setPageIndex(pageIndex - 1) // e.g. deleted the last row of the last page
      })
      .catch((e) => setErr(fail(e)))
  }
  useEffect(load, [res.name, parentId, pageIndex, applied])
  const cols = listColumns(res)
  const [sortBy, setSortBy] = useState<string | null>(null)
  const [dir, setDir] = useState<1 | -1>(1)
  const [page, setPage] = useState(1)
  const view = rows ? sortRows(serverSearch ? rows : filterRows(rows, cols, q), cols.find((c) => c.name === sortBy) ?? null, dir) : []
  const pg = pagination
    ? {
        items: view,
        page: pageIndex + 1,
        pages: total !== null ? Math.max(1, Math.ceil(total / size)) : pageIndex + 1 + (rows && rows.length >= size ? 1 : 0),
      }
    : paginate(view, page, 20)
  const goto = (n: number) => (pagination ? setPageIndex(n - 1) : setPage(n))
  const toggleSort = (name: string) => {
    if (sortBy === name) setDir(dir === 1 ? -1 : 1)
    else { setSortBy(name); setDir(1) }
  }

  async function remove(id: string) {
    if (!res.operations.delete || !confirm(`Delete ${res.name} ${id}?`)) return
    try { await api("DELETE", itemUrl(res, id, parentId)); load() } catch (e) { setErr(fail(e)) }
  }

  return (
    <>
      {res.parent && <p><a href={`#/${res.parent.name}`}>← {res.parent.name}</a></p>}
      <div class="bar">
        <h1>{res.parent ? `${res.name} · ${res.parent.name} #${parentId}` : res.name}</h1>
        {res.operations.create && <a class="btn" href={`${resourceHref(res, parentId)}/new`}>New</a>}
      </div>
      {err && <p class="err" role="alert">{err}</p>}
      {!op && <p class="muted">This resource has no list endpoint.</p>}
      {op && rows === null && !err && <p class="muted">Loading…</p>}
      {rows && rows.length === 0 && <p class="muted">{q.trim() ? "No matches." : "Nothing here yet."}</p>}
      {rows && (rows.length > 0 || q !== "" || applied !== "") && (
        <input type="search" class="search" placeholder={serverSearch || !pagination ? "Search…" : "Search this page…"} aria-label="Search" value={q} onInput={(e) => { setQ(e.currentTarget.value); setPage(1) }} />
      )}
      {rows && rows.length > 0 && view.length === 0 && <p class="muted">No matches.</p>}
      {rows && view.length > 0 && (
        <div class="scroll">
          <table>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.name} aria-sort={sortBy === c.name ? (dir === 1 ? "ascending" : "descending") : undefined}>
                    <button class="th" onClick={() => toggleSort(c.name)}>{c.name}{sortBy === c.name ? (dir === 1 ? " ▲" : " ▼") : ""}</button>
                  </th>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {pg.items.map((row, i) => {
                const id = rowId(res, row)
                return (
                  <tr key={id ?? i}>
                    {cols.map((c) => <td key={c.name}>{String(row[c.name] ?? "")}</td>)}
                    <td class="actions">
                      {id && nested.map((n) => <a key={n.name} href={resourceHref(n, id)}>{n.name}</a>)}
                      {id && res.operations.detail && <a href={`${resourceHref(res, parentId)}/${encodeURIComponent(id)}`}>Edit</a>}
                      {id && res.operations.delete && <button class="ghost" onClick={() => remove(id)}>Delete</button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {pagination && rows && rows.length > 0 && <p class="muted">{serverSearch ? "Search is done by the API; sorting applies to the loaded page only." : "Search and sorting apply to the loaded page only."}</p>}
      {(pg.pages > 1 || pg.page > 1) && (
        <div class="bar pager">
          <button class="ghost" disabled={pg.page <= 1} onClick={() => goto(pg.page - 1)}>Previous</button>
          <span class="muted">
            Page {pg.page}{total !== null || !pagination ? ` of ${pg.pages}` : ""} · {pagination ? (total !== null ? `${total} rows` : `${rows?.length ?? 0} rows on this page`) : `${view.length} rows`}
          </span>
          <button class="ghost" disabled={pg.page >= pg.pages} onClick={() => goto(pg.page + 1)}>Next</button>
        </div>
      )}
    </>
  )
}

function Form({ res, parentId, id, onAuth }: { res: ResourceModel; parentId: string | null; id: string | null; onAuth: () => void }) {
  const fields = res.formFields
  const [raw, setRaw] = useState<Record<string, string | boolean>>(toRaw(fields, null))
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const fail = useRequest(onAuth)

  useEffect(() => {
    if (id === null) return
    api<Record<string, unknown>>("GET", itemUrl(res, id, parentId)).then((row) => setRaw(toRaw(fields, row))).catch((e) => setErr(fail(e)))
  }, [id])

  async function submit(e: Event) {
    e.preventDefault()
    const { body, errors } = buildBody(fields, raw)
    setErrors(errors)
    if (Object.keys(errors).length) return
    setBusy(true); setErr("")
    try {
      if (id === null) await api("POST", collectionUrl(res, parentId), body)
      else await api(res.operations.update.method.toUpperCase(), itemUrl(res, id, parentId), body)
      location.hash = resourceHref(res, parentId)
    } catch (e) { setErr(fail(e)) } finally { setBusy(false) }
  }

  const canSave = id === null ? !!res.operations.create : !!res.operations.update
  return (
    <form class="card" onSubmit={submit} noValidate>
      <h1>{id === null ? `Create (${res.name})` : `Edit ${res.name} #${id}`}</h1>
      {fields.length === 0 && <p class="muted">No editable fields were found in the API schema.</p>}
      {fields.map((f) => (
        <label key={f.name}>
          <span>{f.name}{f.required && !f.nullable ? " *" : ""}</span>
          {f.type === "boolean" ? (
            <input type="checkbox" checked={raw[f.name] === true} onChange={(e) => setRaw({ ...raw, [f.name]: e.currentTarget.checked })} />
          ) : f.enum ? (
            <select value={String(raw[f.name] ?? "")} onChange={(e) => setRaw({ ...raw, [f.name]: e.currentTarget.value })}>
              <option value="">—</option>
              {f.enum.map((o) => <option key={String(o)} value={String(o)}>{String(o)}</option>)}
            </select>
          ) : f.type === "integer" || f.type === "number" ? (
            <input type="number" step={f.type === "number" ? "any" : "1"} value={String(raw[f.name] ?? "")} onInput={(e) => setRaw({ ...raw, [f.name]: e.currentTarget.value })} />
          ) : (
            <input type="text" value={String(raw[f.name] ?? "")} onInput={(e) => setRaw({ ...raw, [f.name]: e.currentTarget.value })} />
          )}
          {errors[f.name] && <em class="err">{errors[f.name]}</em>}
        </label>
      ))}
      {err && <p class="err" role="alert">{err}</p>}
      <div class="bar">
        <a href={resourceHref(res, parentId)}>Cancel</a>
        {canSave && <button type="submit" disabled={busy}>{busy ? "Saving…" : "Save"}</button>}
      </div>
    </form>
  )
}
