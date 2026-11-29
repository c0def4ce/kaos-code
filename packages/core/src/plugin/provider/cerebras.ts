import { Effect } from "effect"
import { define } from "@kaos-code/plugin/effect/plugin"

export const CerebrasPlugin = define({
  id: "kaos-code.provider.cerebras",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.provider.transform((evt) => {
      for (const item of evt.list()) {
        if (item.provider.package !== "@kaos-code/ai/providers/cerebras") continue
        evt.update(item.provider.id, (provider) => {
          provider.headers = { ...provider.headers, "X-Cerebras-3rd-Party-Integration": "kaos-code" }
        })
      }
    })
  }),
})
