// The module lists only: `gui()` reads them at build time, so this file imports nothing.

/**
 * The modules a plugin's `./gui-experimental` bundle may require that both processes provide, each its own instance.
 * Main maps `@kaos-code/plugin/gui` to the main SDK and a window maps `@kaos-code/plugin/gui/main` to the window SDK:
 * both export the same `Plugin`, `Store`, `Ipc`, `Contract` and `Registry`, so one definition and contract serve both
 * processes. `@kaos-code/plugin/rpc` is here because a plugin's `./rpc` contract imports it, and its GUI imports that
 * contract.
 */
export const pluginSharedModules = [
  "effect",
  "@kaos-code/plugin/gui",
  "@kaos-code/plugin/gui/main",
  "@kaos-code/plugin/rpc",
  "@kaos-code/schema/rpc",
  "@kaos-code/client",
  "@kaos-code/client/effect",
] as const

/**
 * The modules only a window provides to a plugin's `./gui-experimental` bundle; main gives the bundle an inert
 * placeholder.
 */
export const pluginWindowModules = [
  "solid-js",
  "solid-js/web",
  "solid-js/store",
  "@kaos-code/plugin/gui/file",
  "@kaos-code/plugin/gui/review",
  "@kaos-code/plugin/gui/browser",
  "@kaos-code/client/solid",
] as const

/** A module name in `pluginSharedModules` or `pluginWindowModules`. */
export type PluginModule = (typeof pluginSharedModules)[number] | (typeof pluginWindowModules)[number]
