import { Effect } from "effect"
import { define } from "@kaos-code/plugin/effect/plugin"

export const ZenmuxPlugin = define({
  id: "kaos-code.provider.zenmux",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.provider.transform((evt) => {
      for (const item of evt.list()) {
        if (item.provider.package !== "@kaos-code/ai/providers/openai-compatible") continue
        if (item.provider.settings?.baseURL !== "https://zenmux.ai/api/v1") continue
        evt.update(item.provider.id, (provider) => {
          provider.headers = {
            "HTTP-Referer": "https://kaos-code.ai/",
            "X-Title": "kaos-code",
            ...provider.headers,
          }
        })
      }
    })
  }),
})
