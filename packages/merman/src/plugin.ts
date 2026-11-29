import { Plugin } from "@kaos-code/plugin/tui"
import { createMermaidCodeBlockRenderer } from "./markdown.js"
import { resolveKaosCodeDiagramPalette } from "./palette.js"

export default Plugin.define({
  id: "kaos-code.merman",
  setup(context) {
    context.markdown.registerCodeBlockRenderer(
      "mermaid",
      createMermaidCodeBlockRenderer(context.renderer, () => ({
        colors: resolveKaosCodeDiagramPalette(context.theme, context.themeMode),
      })),
    )
  },
})
