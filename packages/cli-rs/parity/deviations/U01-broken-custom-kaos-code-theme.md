# U01: a broken custom `kaos-code` theme falls back to the built-in one

**TypeScript.** A custom theme file named `kaos-code` replaces the built-in `kaos-code` theme
(`packages/tui/src/theme/index.ts:42-52`), and `kaos-code` is the theme every failed theme falls back to. When the
custom `kaos-code` is malformed, that fallback fails too: the `selected` memo rethrows for `kaos-code`
(`packages/tui/src/context/theme.tsx:298-308`), so the TUI stops. For example, `setCustomThemes({ kaos-code: { base:
{} } })` makes `parseTheme(allThemes().kaos-code)` throw `Invalid theme: kaos-code value is an invalid value`.

**Rust.** `ThemeState` (`crates/ui/src/theme/state.rs`) shows the failed theme's error toast as for any broken
theme, then loads the built-in `kaos-code` theme and logs `custom theme kaos-code: <message>; using the built-in
kaos-code theme`. This holds whether the broken custom `kaos-code` was selected or was the fallback of another theme
(a broken custom theme, or `system` without a terminal palette).

**Reason.** Defects the TypeScript client shares are fixed in Rust and recorded as deviations. A broken theme file should not stop the client.
