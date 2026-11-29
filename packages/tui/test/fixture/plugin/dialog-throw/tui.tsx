import { Plugin } from "@kaos-code/plugin/tui"

// A dialog that throws while rendering (anomalyco/kaos-code#61101).
export default Plugin.define({
  id: "fixture.dialog-throw",
  setup(context) {
    context.ui.dialog.show(() => {
      throw new Error("dialog exploded")
    })
  },
})
