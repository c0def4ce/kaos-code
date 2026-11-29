import { expect, test } from "bun:test"
import { rankSessionTitle } from "./session-match"

test.each([
  { title: "KAOS_CODE CONSOLE", query: "open con", rank: 1 },
  { title: "KAOS_CODE CONSOLE", query: "KAOS_CODE CONSOLE", rank: 0 },
  { title: "KAOS_CODE CONSOLE", query: "kaos-code console", rank: 0 },
  { title: "KAOS_CODE CONSOLE", query: "console", rank: 2 },
  { title: "KAOS_CODE CONSOLE", query: "KAOS_CODE CONSOLE ", rank: undefined },
  { title: "KAOS_CODE CONSOLE", query: "KAOS_CODE CONSOLE on", rank: undefined },
  { title: "HOME", query: "HOME ", rank: undefined },
  { title: "HOME", query: "home", rank: 0 },
  { title: "Home office", query: "home", rank: 1 },
  { title: "Back home", query: "home", rank: 2 },
  { title: "foobar", query: "foo bar", rank: undefined },
  { title: "foo bar", query: "foo bar", rank: 0 },
  { title: "console", query: "sole", rank: undefined },
])("$query against $title: $rank", (row) => {
  expect(rankSessionTitle(row.title, row.query)).toBe(row.rank)
})
