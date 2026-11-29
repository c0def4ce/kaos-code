import { expect, test } from "bun:test"
import { selectTheme, selectThemeMode, supportsThemeMode, themeModes } from "@kaos-code/theme/tui"
import { getKaosCodeClassicTheme } from "../../../src/theme"

test("selects complete light and dark themes independently", () => {
  const light = selectTheme(getKaosCodeClassicTheme(), "light")
  const dark = selectTheme(getKaosCodeClassicTheme(), "dark")
  expect(selectTheme(getKaosCodeClassicTheme())).toEqual(light)
  expect(light.hue).toEqual(getKaosCodeClassicTheme().light.hue)
  expect(dark.text).toEqual(getKaosCodeClassicTheme().base.text)
  expect(dark.hue).toEqual(getKaosCodeClassicTheme().dark.hue)
  expect(selectThemeMode(getKaosCodeClassicTheme(), "dark")).toEqual({ theme: dark, mode: "dark" })
})

test("selects the available mode when the requested mode is missing", () => {
  const lightOnly = { base: getKaosCodeClassicTheme().base, light: getKaosCodeClassicTheme().light } as const
  const darkOnly = { base: getKaosCodeClassicTheme().base, dark: getKaosCodeClassicTheme().dark } as const

  expect(themeModes(lightOnly)).toEqual(["light"])
  expect(themeModes(darkOnly)).toEqual(["dark"])
  expect(supportsThemeMode(lightOnly, "light")).toBeTrue()
  expect(supportsThemeMode(lightOnly, "dark")).toBeFalse()
  expect(selectThemeMode(lightOnly, "dark")).toEqual({ theme: selectTheme(getKaosCodeClassicTheme(), "light"), mode: "light" })
  expect(selectThemeMode(darkOnly, "light")).toEqual({ theme: selectTheme(getKaosCodeClassicTheme(), "dark"), mode: "dark" })
})
