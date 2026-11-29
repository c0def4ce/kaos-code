import { ensurePluginRuntime, provides } from "@kaos-code/plugin/runtime"
import { Plugin, PluginContextProvider, usePlugin } from "@kaos-code/plugin/tui"
import { ensureRuntimePluginSupport } from "@opentui/solid/runtime-plugin-support/configure"

ensurePluginRuntime()
ensureRuntimePluginSupport({
  additional: {
    "@kaos-code/plugin/tui": { Plugin, PluginContextProvider, usePlugin },
  },
  preserve: provides,
})
