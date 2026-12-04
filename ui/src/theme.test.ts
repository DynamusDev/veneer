import { describe, expect, it } from "vitest"
import { BG, contrast, parseHex, themeColors } from "./theme"

describe("themeColors", () => {
  it("keeps a bright accent as it is and picks dark text for it", () => {
    const c = themeColors("#2ee59d")!
    expect(c.accent).toBe("#2ee59d")
    expect(c.onAccent).toBe("#03140c")
  })
  it("lightens a dark brand colour until it reads on the dark page (3:1)", () => {
    const c = themeColors("#1e3a8a")!
    expect(c.accent).not.toBe("#1e3a8a")
    expect(contrast(parseHex(c.accent)!, parseHex(BG)!)).toBeGreaterThanOrEqual(3)
  })
  it("uses white text on a mid-tone accent where it has more contrast than near-black", () => {
    const c = themeColors("#7c3aed")!
    const a = parseHex(c.accent)!
    const chosen = parseHex(c.onAccent)!
    expect(contrast(a, chosen)).toBeGreaterThanOrEqual(contrast(a, [3, 20, 12]))
  })
  it("the hover colour is lighter than the accent", () => {
    const c = themeColors("#e11d48")!
    expect(parseHex(c.hover)!.reduce((s, v) => s + v, 0)).toBeGreaterThan(parseHex(c.accent)!.reduce((s, v) => s + v, 0))
  })
  it("accepts short hex and rejects anything else", () => {
    expect(themeColors("#0af")).not.toBeNull()
    expect(themeColors("red")).toBeNull()
    expect(themeColors("#fff; x")).toBeNull()
  })
})
