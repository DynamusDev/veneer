import { describe, expect, it } from "vitest"
import { LANGS, detectLang, dictionaries } from "./i18n"

describe("detectLang", () => {
  it("a saved choice beats the browser language", () => {
    expect(detectLang("en", ["pt-BR"])).toBe("en")
    expect(detectLang("pt", ["en-US"])).toBe("pt")
  })
  it("ignores an unknown saved value", () => {
    expect(detectLang("fr", ["pt-PT"])).toBe("pt")
  })
  it("uses the first browser language we support, any pt-* counts", () => {
    expect(detectLang(null, ["pt-BR", "en"])).toBe("pt")
    expect(detectLang(null, ["PT"])).toBe("pt")
    expect(detectLang(null, ["fr-FR", "en-GB"])).toBe("en")
    expect(detectLang(null, ["pt-BR"])).toBe("pt")
  })
  it("falls back to English", () => {
    expect(detectLang(null, [])).toBe("en")
    expect(detectLang(null, ["de", "ja"])).toBe("en")
  })
})

describe("dictionaries", () => {
  it("every language has exactly the same keys (no missing translation)", () => {
    const keys = (l: (typeof LANGS)[number]) => Object.keys(dictionaries[l]).sort()
    expect(keys("pt")).toEqual(keys("en"))
    for (const l of LANGS) expect(Object.keys(dictionaries[l].errors).sort()).toEqual(["integer", "invalid_json", "number", "required"])
  })
  it("formats parameters and pages in both languages", () => {
    expect(dictionaries.en.pageOf(2, 5)).toBe("Page 2 of 5")
    expect(dictionaries.pt.pageOf(2, 5)).toBe("Página 2 de 5")
    expect(dictionaries.pt.pageOf(2, null)).toBe("Página 2")
    expect(dictionaries.pt.confirmDelete("items", "3")).toBe("Excluir items 3?")
    expect(dictionaries.pt.errors.required).toBe("Obrigatório")
  })
})
