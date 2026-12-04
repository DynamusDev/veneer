"use client"

import { useMemo, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Dict } from "@/lib/dictionaries"
import { detectResources, loadSpec, SpecError, type AppModel, type FieldModel, type ResourceModel } from "@/lib/veneer/model"
import { validateTheme } from "@/lib/veneer/theme"

type T = Dict["playground"]
const MAX_BYTES = 5_000_000
const DEFAULT_ACCENT = "#2ee59d"
const fill = (s: string, n: string | number) => s.replace("{n}", String(n))

type Analysis = { model: AppModel } | { error: string } | null

/** Runs entirely in the browser: parse, then the same detector the Node adapter uses. */
function analyse(text: string, t: T): Analysis {
  if (!text.trim()) return null
  if (text.length > MAX_BYTES) return { error: t.tooBig }
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    return { error: t.invalidJson }
  }
  try {
    const spec = loadSpec(raw as never)
    return { model: detectResources(spec, String(spec.info?.title ?? "")) }
  } catch (e) {
    return { error: e instanceof SpecError ? `${t.notOpenapi}: ${e.message}` : t.invalidJson }
  }
}

const columns = (r: ResourceModel): FieldModel[] => r.fields.filter((f) => f.type !== "object" && f.type !== "array").slice(0, 6)

/** Made-up cell values so the preview looks like a screen; clearly labelled as a preview. */
function sample(f: FieldModel, i: number): string {
  if (f.enum?.length) return String(f.enum[i % f.enum.length])
  if (f.type === "integer") return /(^|_)id$/i.test(f.name) ? String(i + 1) : String((i + 1) * 3)
  if (f.type === "number") return (9.5 + i * 4).toFixed(1)
  if (f.format === "date-time" || f.format === "date") return `2026-12-0${i + 1}`
  if (f.format === "email") return `user${i + 1}@example.com`
  return `${f.name} ${i + 1}`
}

function readableOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const lum = (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255
  return lum > 0.5 ? "#03140c" : "#ffffff"
}

function accentOf(input: string): { value: string; invalid: boolean } {
  if (!input.trim()) return { value: DEFAULT_ACCENT, invalid: false }
  try {
    const th = validateTheme({ accent: input.trim() })
    return { value: th?.accent ?? DEFAULT_ACCENT, invalid: false }
  } catch {
    return { value: DEFAULT_ACCENT, invalid: true }
  }
}

export function Playground({ t, signupHref }: { t: T; signupHref: string }) {
  const [text, setText] = useState("")
  const [name, setName] = useState("")
  const [accentInput, setAccentInput] = useState("")
  const [sel, setSel] = useState("")
  const [tab, setTab] = useState<"list" | "form">("list")
  const result = useMemo(() => analyse(text, t), [text, t])
  const accent = accentOf(accentInput)

  async function loadExample() {
    const r = await fetch("/examples/fastapi-demo.json")
    setText(await r.text())
    setSel("")
  }
  async function loadFile(file: File | undefined) {
    if (!file) return
    if (file.size > MAX_BYTES) return setText("x".repeat(MAX_BYTES + 1)) // surfaces the "too large" message
    setText(await file.text())
    setSel("")
  }

  const model = result && "model" in result ? result.model : null
  const res = model ? (model.resources.find((r) => r.name === sel) ?? model.resources[0]) : undefined
  const brand = name.trim() || model?.title || "App"

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-6">
        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <label htmlFor="spec" className="mb-2 block text-sm font-medium">{t.specLabel}</label>
          <textarea
            id="spec"
            value={text.length > MAX_BYTES ? "" : text}
            onChange={(e) => { setText(e.target.value); setSel("") }}
            placeholder={t.specPlaceholder}
            spellCheck={false}
            className="h-56 w-full resize-y rounded-lg border bg-background p-3 font-mono text-xs leading-5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button type="button" onClick={loadExample}>{t.loadExample}</Button>
            <label className="inline-flex h-8 cursor-pointer items-center rounded-lg border px-3 text-sm hover:bg-muted">
              {t.chooseFile}
              <input type="file" accept="application/json,.json" className="sr-only" onChange={(e) => loadFile(e.target.files?.[0])} />
            </label>
            {text && <Button type="button" variant="ghost" onClick={() => { setText(""); setSel("") }}>{t.clear}</Button>}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{t.privacy}</p>
        </section>

        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="mb-3 text-sm font-medium">{t.brandTitle}</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs text-muted-foreground">
              {t.nameLabel}
              <Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} placeholder={t.namePlaceholder} className="h-9 text-sm text-foreground" />
            </label>
            <label className="grid gap-1.5 text-xs text-muted-foreground">
              {t.accentLabel}
              <span className="flex gap-2">
                <input
                  type="color"
                  aria-label={t.accentLabel}
                  value={accent.value}
                  onChange={(e) => setAccentInput(e.target.value)}
                  className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border bg-background p-1"
                />
                <Input value={accentInput} onChange={(e) => setAccentInput(e.target.value)} placeholder={DEFAULT_ACCENT} aria-invalid={accent.invalid} className="h-9 font-mono text-sm text-foreground" />
              </span>
              {accent.invalid && <span role="alert" className="text-destructive">{t.accentInvalid}</span>}
            </label>
          </div>
        </section>
      </div>

      <section aria-label={t.previewAria} className="min-w-0">
        {!result && <p className="rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{t.empty}</p>}
        {result && "error" in result && <p role="alert" className="rounded-xl border border-destructive/40 p-4 text-sm text-destructive">{result.error}</p>}
        {model && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {fill(t.found, model.resources.length)}
              {model.unsupported.length > 0 && <> · {fill(t.hidden, model.unsupported.length)}</>}
            </p>

            {res && (
              <div
                className="overflow-hidden rounded-xl border bg-[#07110c] text-[#e6efe9]"
                style={{ "--g": accent.value, "--on-g": readableOn(accent.value) } as React.CSSProperties}
              >
                <div className="flex h-12 items-center justify-between border-b border-white/10 bg-[#050d09] px-4 text-sm font-medium">{brand}</div>
                <div className="flex flex-wrap gap-1 border-b border-white/10 px-3 py-2">
                  {model.resources.filter((r) => !r.parent).concat(model.resources.filter((r) => r.parent)).map((r) => (
                    <button
                      key={r.name}
                      type="button"
                      aria-pressed={r.name === res.name}
                      onClick={() => setSel(r.name)}
                      className={`h-8 rounded-lg px-3 text-sm transition-colors ${r.name === res.name ? "bg-white/10 text-white" : "text-[#a3b3aa] hover:bg-white/5"}`}
                    >
                      {r.parent ? `${r.parent.name} › ${r.name}` : r.name}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between px-4 pt-4">
                  <div role="group" className="flex gap-1">
                    {(["list", "form"] as const).map((k) => (
                      <button
                        key={k}
                        type="button"
                        aria-pressed={tab === k}
                        onClick={() => setTab(k)}
                        className={`h-8 rounded-lg px-3 text-xs ${tab === k ? "bg-white/10 text-white" : "text-[#a3b3aa] hover:bg-white/5"}`}
                      >
                        {k === "list" ? t.listTab : t.formTab}
                      </button>
                    ))}
                  </div>
                  {res.operations.create && <span className="rounded-lg bg-(--g) px-3 py-1.5 text-sm font-medium text-(--on-g)">+ {t.newButton}</span>}
                </div>

                {tab === "list" ? (
                  <div className="overflow-x-auto p-4">
                    <table className="w-full min-w-[420px] border-collapse text-left text-sm">
                      <thead>
                        <tr className="text-xs text-[#7d8d84]">{columns(res).map((c) => <th key={c.name} className="px-3 py-2 font-medium">{c.name}</th>)}</tr>
                      </thead>
                      <tbody>
                        {[0, 1, 2].map((i) => (
                          <tr key={i} className="border-t border-white/10">
                            {columns(res).map((c) => (
                              <td key={c.name} className="px-3 py-2.5">
                                {c.type === "boolean" ? (
                                  <span className="inline-flex items-center gap-2 text-[#a3b3aa]">
                                    <i className={`size-2 rounded-full ${i % 2 === 0 ? "bg-(--g)" : "ring-[1.5px] ring-[#7d8d84] ring-inset"}`} />
                                    {i % 2 === 0 ? "Yes" : "No"}
                                  </span>
                                ) : (
                                  <span className={/(^|_)id$/i.test(c.name) ? "font-mono text-xs text-[#7d8d84]" : c.type === "number" || c.type === "integer" ? "font-mono" : ""}>{sample(c, i)}</span>
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="space-y-3 p-4">
                    {res.formFields.length === 0 && <p className="text-sm text-[#7d8d84]">—</p>}
                    {res.formFields.map((f) => (
                      <div key={f.name} className="grid gap-1.5 text-xs text-[#a3b3aa]">
                        <span>{f.name}{f.required && !f.nullable ? ` * (${t.required})` : ""}</span>
                        {f.type === "boolean" ? (
                          <span className="size-4 rounded border border-white/20" />
                        ) : (
                          <span className="flex h-9 items-center rounded-lg border border-white/10 bg-[#07110c] px-3 font-mono text-[#7d8d84]">
                            {f.enum ? f.enum.map(String).join(" | ") : f.type}{f.format ? ` (${f.format})` : ""}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {res && (
              <dl className="grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="text-muted-foreground">{t.operations}</dt>
                <dd>{Object.keys(res.operations).join(", ") || t.none}</dd>
                <dt className="text-muted-foreground">{t.pagination}</dt>
                <dd>{res.pagination ? `${res.pagination.sizeParam}: ${res.pagination.style === "offset" ? t.paginationOffset : t.paginationPage}` : t.none}</dd>
                <dt className="text-muted-foreground">{t.search}</dt>
                <dd>{res.search ? fill(t.searchParam, res.search.param) : t.none}</dd>
                {res.parent && (<><dt className="text-muted-foreground">{fill(t.nestedUnder, res.parent.name)}</dt><dd><code className="text-xs">{res.collectionPath}</code></dd></>)}
              </dl>
            )}

            <p className="text-xs text-muted-foreground">{t.sampleNote}</p>

            {model.unsupported.length > 0 && (
              <details className="rounded-xl border p-4 text-sm">
                <summary className="cursor-pointer font-medium">{t.unsupportedTitle} ({model.unsupported.length})</summary>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  {model.unsupported.map((u) => <li key={u}><code className="text-xs">{u}</code></li>)}
                </ul>
              </details>
            )}

            <p className="text-sm">
              {t.cta} <a href={signupHref} className="text-primary underline underline-offset-4">{t.ctaLink}</a>
            </p>
          </div>
        )}
      </section>
    </div>
  )
}
