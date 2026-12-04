import { describe, expect, it } from "vitest"
import { loginRedirectUrl, readHandoff } from "./auth"

describe("readHandoff", () => {
  it("returns the token when the state matches", () => {
    expect(readHandoff("#access_token=abc.def-123&state=s1", "s1")).toEqual({ token: "abc.def-123" })
  })
  it("rejects a different or missing state (someone else's link must not sign you in)", () => {
    expect(readHandoff("#access_token=abc&state=other", "s1")).toBeNull()
    expect(readHandoff("#access_token=abc", "s1")).toBeNull()
    expect(readHandoff("#access_token=abc&state=s1", null)).toBeNull()
  })
  it("rejects tokens with unexpected characters or that are too long", () => {
    expect(readHandoff("#access_token=a%20b&state=s1", "s1")).toBeNull()
    expect(readHandoff("#access_token=<script>&state=s1", "s1")).toBeNull()
    expect(readHandoff(`#access_token=${"a".repeat(4097)}&state=s1`, "s1")).toBeNull()
    expect(readHandoff("#access_token=&state=s1", "s1")).toBeNull()
  })
  it("ignores ordinary route hashes", () => {
    expect(readHandoff("#/items", "s1")).toBeNull()
  })
})

describe("loginRedirectUrl", () => {
  const here = { href: "https://app.example.com/app/#/items", origin: "https://app.example.com", pathname: "/app/", search: "" }
  it("resolves a path against the app and carries return and state, without the hash", () => {
    const u = new URL(loginRedirectUrl("/auth/login", here, "abc"))
    expect(u.origin + u.pathname).toBe("https://app.example.com/auth/login")
    expect(u.searchParams.get("return")).toBe("https://app.example.com/app/")
    expect(u.searchParams.get("state")).toBe("abc")
  })
  it("keeps an https login URL on its own host and its existing query", () => {
    const u = new URL(loginRedirectUrl("https://sso.example.com/start?tenant=7", here, "abc"))
    expect(u.host).toBe("sso.example.com")
    expect(u.searchParams.get("tenant")).toBe("7")
    expect(u.searchParams.get("state")).toBe("abc")
  })
})
