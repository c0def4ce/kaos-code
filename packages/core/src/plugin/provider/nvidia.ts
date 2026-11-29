import { Effect } from "effect"
import { define } from "@kaos-code/plugin/effect/plugin"

export const NvidiaPlugin = define({
  id: "kaos-code.provider.nvidia",
  effect: Effect.fn(function* (ctx) {
    yield* ctx.provider.transform((evt) => {
      for (const item of evt.list()) {
        if (item.provider.package !== "@kaos-code/ai/providers/openai-compatible") continue
        if (item.provider.settings?.baseURL !== "https://integrate.api.nvidia.com/v1") continue
        evt.update(item.provider.id, (provider) => {
          provider.headers = {
            ...provider.headers,
            "HTTP-Referer": "https://kaos-code.ai/",
            "X-Title": "kaos-code",
            "X-BILLING-INVOKE-ORIGIN": provider.headers?.["X-BILLING-INVOKE-ORIGIN"] ?? "KAOS Code",
          }
        })
      }
    })
  }),
})
