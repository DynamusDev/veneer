import { useEffect, useRef, useState } from "preact/hooks"
import { ApiError, api, token } from "./api"
import { type FieldError, buildBody, collectionUrl, extractRows, extractTotal, listUrl, pageSize, filterRows, itemUrl, listColumns, paginate, parseRoute, resourceHref, rowId, sortRows, toRaw } from "./lib"
import { Icon } from "./icons"
import { applyTheme } from "./theme"
import { consumeHandoff, startLogin } from "./auth"
import { LANGS, LangContext, dictionaries, loadLang, saveLang, useT, type Lang } from "./i18n"
import type { AppModel, FieldModel, ResourceModel } from "./types"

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
  const [lang, setLangState] = useState<Lang>(loadLang)
  const t = dictionaries[lang]
  useEffect(() => { document.documentElement.lang = t.htmlLang }, [lang])
  const setLang = (l: Lang) => { saveLang(l); setLangState(l) }
  return (
    <LangContext.Provider value={t}>
      <Main other={LANGS.find((l) => l !== lang)!} setLang={setLang} />
    </LangContext.Provider>
  )
}

function Main({ other, setLang }: { other: Lang; setLang: (l: Lang) => void }) {
  const t = useT()
  const [model, setModel] = useState<AppModel | null>(null)
  const [error, setError] = useState("")
  const [handoff] = useState(consumeHandoff) // before useHash: it clears the token from the address bar
  const [authed, setAuthed] = useState(() => handoff === "ok" || !!token.get())
  const hash = useHash()

  useEffect(() => {
    fetch("./_veneer.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(t.loadError(r.status)))))
      .then((m: AppModel) => { applyTheme(m.theme, m.theme?.name || m.title || "App"); setModel(m) })
      .catch((e) => setError(String(e.message ?? e)))
  }, [])

  const brand = model ? model.theme?.name || model.title || "App" : ""
  const sw = { other, setLang, brand, logo: model?.theme?.logo }
  if (error) return <Shell {...sw}><p class="err" role="alert">{error}</p></Shell>
  if (!model) return <Shell {...sw}><p class="muted">{t.loading}</p></Shell>
  if (!authed) return <Shell {...sw}><Login onDone={() => setAuthed(true)} loginUrl={model.auth?.loginUrl} failed={handoff === "failed"} /></Shell>

  const { res, parentId, sub } = parseRoute(hash, model.resources)
  const topLevel = model.resources.filter((r) => !r.parent)
  const activeTop = res?.parent ? res.parent.name : res?.name
  const logout = () => { token.clear(); setAuthed(false) }

  return (
    <Shell {...sw} onLogout={logout}>
      <div class="layout">
        <nav aria-label={t.resourcesAria}>
          {topLevel.map((r) => (
            <a key={r.name} href={`#/${r.name}`} aria-current={r.name === activeTop ? "page" : undefined}><Icon name="list" />{r.name}</a>
          ))}
        </nav>
        <section>
          {!res && <p class="muted">{t.pickResource}</p>}
          {res && !sub && <List key={res.name + (parentId ?? "")} res={res} parentId={parentId} nested={model.resources.filter((r) => r.parent?.name === res.name)} onAuth={logout} />}
          {res && sub && <Form key={res.name + (parentId ?? "") + sub} res={res} parentId={parentId} id={sub === "new" ? null : sub} onAuth={logout} />}
          {model.unsupported.length > 0 && (
            <details class="muted"><summary>{t.hiddenEndpoints(model.unsupported.length)}</summary>
              <ul>{model.unsupported.map((u) => <li key={u}><code>{u}</code></li>)}</ul>
            </details>
          )}
        </section>
      </div>
    </Shell>
  )
}

function Shell(p: { brand: string; logo?: string; onLogout?: () => void; other: Lang; setLang: (l: Lang) => void; children: preact.ComponentChildren }) {
  const t = useT()
  return (
    <>
      <header>
        <span class="brand">
          {p.logo && <img src={p.logo} alt="" height="24" onError={(e) => { e.currentTarget.style.display = "none" }} />}
          <strong>{p.brand}</strong>
        </span>
        <span class="bar">
          <button class="ghost" lang={dictionaries[p.other].htmlLang} aria-label={t.switchAria} onClick={() => p.setLang(p.other)}><Icon name="globe" />{t.switchTo}</button>
          {p.onLogout && <button class="ghost" onClick={p.onLogout}><Icon name="log-out" />{t.logout}</button>}
        </span>
      </header>
      <main>{p.children}</main>
    </>
  )
}

function Login({ onDone, loginUrl, failed }: { onDone: () => void; loginUrl?: string; failed: boolean }) {
  const t = useT()
  const [v, setV] = useState("")
  if (loginUrl)
    return (
      <div class="card narrow">
        <h1>{t.signIn}</h1>
        {failed && <p class="err" role="alert">{t.loginFailed}</p>}
        <button type="button" onClick={() => startLogin(loginUrl)}>{t.continueToSignIn}</button>
        <p class="muted">{t.ssoNote}</p>
      </div>
    )
  return (
    <form class="card narrow" onSubmit={(e) => { e.preventDefault(); if (v.trim()) { token.set(v.trim()); onDone() } }}>
      <h1>{t.signIn}</h1>
      <label>{t.apiToken}<input type="password" value={v} onInput={(e) => setV(e.currentTarget.value)} autocomplete="off" required /></label>
      <button type="submit">{t.continue}</button>
      <p class="muted">{t.tokenNote}</p>
    </form>
  )
}

const isNum = (c: FieldModel) => c.type === "integer" || c.type === "number"

/** One table cell: numbers right-aligned in mono, ids quiet mono, booleans as a status dot. */
function Cell({ col, value }: { col: FieldModel; value: unknown }) {
  const t = useT()
  if (typeof value === "boolean")
    return <td><span class="status"><i class={value ? "dot on" : "dot"} aria-hidden="true" />{value ? t.yes : t.no}</span></td>
  const text = String(value ?? "")
  if (col.name === "id" || col.name.endsWith("_id")) return <td class="mono">{text}</td>
  return <td class={isNum(col) ? "num" : undefined}>{text}</td>
}

function useRequest(onAuth: () => void) {
  return (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) { onAuth(); return "" }
    return e instanceof Error ? e.message : String(e)
  }
}

function List({ res, parentId, nested, onAuth }: { res: ResourceModel; parentId: string | null; nested: ResourceModel[]; onAuth: () => void }) {
  const t = useT()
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
    api(op.method.toUpperCase(), listUrl(res, parentId, { pageIndex, size, search: applied }), undefined, `${res.name}.list`)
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
    if (!res.operations.delete || !confirm(t.confirmDelete(res.name, id))) return
    try { await api("DELETE", itemUrl(res, id, parentId), undefined, `${res.name}.delete`); load() } catch (e) { setErr(fail(e)) }
  }

  return (
    <>
      {res.parent && <a class="back" href={`#/${res.parent.name}`}><Icon name="arrow-left" />{res.parent.name}</a>}
      <div class="bar">
        <h1>{res.parent ? `${res.name} · ${res.parent.name} #${parentId}` : res.name}</h1>
        {res.operations.create && <a class="btn" href={`${resourceHref(res, parentId)}/new`}><Icon name="plus" />{t.create}</a>}
      </div>
      {err && <p class="err" role="alert">{err}</p>}
      {!op && <p class="muted">{t.noListEndpoint}</p>}
      {op && rows === null && !err && <p class="muted">{t.loading}</p>}
      {rows && rows.length === 0 && <p class="muted">{q.trim() ? t.noMatches : t.nothingYet}</p>}
      {rows && (rows.length > 0 || q !== "" || applied !== "") && (
        <div class="searchbox">
          <Icon name="search" />
          <input type="search" class="search" placeholder={serverSearch || !pagination ? t.search : t.searchPage} aria-label={t.search.replace("…", "")} value={q} onInput={(e) => { setQ(e.currentTarget.value); setPage(1) }} />
        </div>
      )}
      {rows && rows.length > 0 && view.length === 0 && <p class="muted">{t.noMatches}</p>}
      {rows && view.length > 0 && (
        <div class="scroll">
          <table>
            <thead>
              <tr>
                {cols.map((c) => (
                  <th key={c.name} class={isNum(c) ? "num" : undefined} aria-sort={sortBy === c.name ? (dir === 1 ? "ascending" : "descending") : undefined}>
                    <button class="th" onClick={() => toggleSort(c.name)}>{c.name}{sortBy === c.name && <Icon name={dir === 1 ? "chevron-up" : "chevron-down"} />}</button>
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
                    {cols.map((c) => <Cell key={c.name} col={c} value={row[c.name]} />)}
                    <td class="actions">
                      {id && nested.map((n) => <a class="sub" key={n.name} href={resourceHref(n, id)}>{n.name}<Icon name="chevron-right" /></a>)}
                      {id && res.operations.detail && <a class="icon-btn" title={t.edit} aria-label={t.edit} href={`${resourceHref(res, parentId)}/${encodeURIComponent(id)}`}><Icon name="pencil" /></a>}
                      {id && res.operations.delete && <button class="icon-btn danger" title={t.delete} aria-label={t.delete} onClick={() => remove(id)}><Icon name="trash" /></button>}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
      {pagination && rows && rows.length > 0 && <p class="muted">{serverSearch ? t.noteServerSearch : t.noteLoadedPage}</p>}
      {(pg.pages > 1 || pg.page > 1) && (
        <div class="bar pager">
          <button class="ghost" disabled={pg.page <= 1} onClick={() => goto(pg.page - 1)}><Icon name="chevron-left" />{t.previous}</button>
          <span class="muted">
            {t.pageOf(pg.page, total !== null || !pagination ? pg.pages : null)} · {pagination ? (total !== null ? t.rowsTotal(total) : t.rowsOnPage(rows?.length ?? 0)) : t.rowsTotal(view.length)}
          </span>
          <button class="ghost" disabled={pg.page >= pg.pages} onClick={() => goto(pg.page + 1)}>{t.next}<Icon name="chevron-right" /></button>
        </div>
      )}
    </>
  )
}

function Form({ res, parentId, id, onAuth }: { res: ResourceModel; parentId: string | null; id: string | null; onAuth: () => void }) {
  const t = useT()
  const fields = res.formFields
  const [raw, setRaw] = useState<Record<string, string | boolean>>(toRaw(fields, null))
  const [errors, setErrors] = useState<Record<string, FieldError>>({})
  const [err, setErr] = useState("")
  const [busy, setBusy] = useState(false)
  const fail = useRequest(onAuth)

  useEffect(() => {
    if (id === null) return
    api<Record<string, unknown>>("GET", itemUrl(res, id, parentId), undefined, `${res.name}.detail`).then((row) => setRaw(toRaw(fields, row))).catch((e) => setErr(fail(e)))
  }, [id])

  async function submit(e: Event) {
    e.preventDefault()
    const { body, errors } = buildBody(fields, raw)
    setErrors(errors)
    if (Object.keys(errors).length) return
    setBusy(true); setErr("")
    try {
      if (id === null) await api("POST", collectionUrl(res, parentId), body, `${res.name}.create`)
      else await api(res.operations.update.method.toUpperCase(), itemUrl(res, id, parentId), body, `${res.name}.update`)
      location.hash = resourceHref(res, parentId)
    } catch (e) { setErr(fail(e)) } finally { setBusy(false) }
  }

  const canSave = id === null ? !!res.operations.create : !!res.operations.update
  return (
    <form class="card" onSubmit={submit} noValidate>
      <h1>{id === null ? t.createTitle(res.name) : t.editTitle(res.name, id)}</h1>
      {fields.length === 0 && <p class="muted">{t.noFields}</p>}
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
          {errors[f.name] && <em class="err">{t.errors[errors[f.name]]}</em>}
        </label>
      ))}
      {err && <p class="err" role="alert">{err}</p>}
      <div class="bar">
        <a href={resourceHref(res, parentId)}>{t.cancel}</a>
        {canSave && <button type="submit" disabled={busy}>{busy ? t.saving : t.save}</button>}
      </div>
    </form>
  )
}
