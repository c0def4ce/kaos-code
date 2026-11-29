import { describe, expect, test } from "bun:test"
import { normalizeBasePath, stripBasePath, withBasePath } from "./base-path"

describe("normalizeBasePath", () => {
  test("is empty at the root", () => {
    expect(normalizeBasePath(undefined)).toBe("")
    expect(normalizeBasePath("/")).toBe("")
    expect(normalizeBasePath("")).toBe("")
  })

  test("has a leading slash and no trailing slash", () => {
    expect(normalizeBasePath("/kaos-code/")).toBe("/kaos-code")
    expect(normalizeBasePath("kaos-code")).toBe("/kaos-code")
    expect(normalizeBasePath("//a/b//")).toBe("/a/b")
  })
})

describe("withBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(withBasePath("/new-session?x=1", "")).toBe("/new-session?x=1")
  })

  test("prefixes paths with the base", () => {
    expect(withBasePath("/", "/kaos-code")).toBe("/kaos-code/")
    expect(withBasePath("/server/a/session/b#m", "/kaos-code")).toBe("/kaos-code/server/a/session/b#m")
  })
})

describe("stripBasePath", () => {
  test("leaves paths alone at the root", () => {
    expect(stripBasePath("/new-session", "")).toBe("/new-session")
  })

  test("removes the base", () => {
    expect(stripBasePath("/kaos-code", "/kaos-code")).toBe("/")
    expect(stripBasePath("/kaos-code/", "/kaos-code")).toBe("/")
    expect(stripBasePath("/kaos-code?draftId=1", "/kaos-code")).toBe("/?draftId=1")
    expect(stripBasePath("/kaos-code/new-session#top", "/kaos-code")).toBe("/new-session#top")
  })

  test("keeps paths outside the base", () => {
    expect(stripBasePath("/kaos-code-other/x", "/kaos-code")).toBe("/kaos-code-other/x")
    expect(stripBasePath("/elsewhere", "/kaos-code")).toBe("/elsewhere")
  })

  test("round-trips with withBasePath", () => {
    for (const path of ["/", "/new-session", "/server/a/session/b?q=1#h"])
      expect(stripBasePath(withBasePath(path, "/kaos-code"), "/kaos-code")).toBe(path)
  })
})
