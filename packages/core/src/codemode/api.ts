export * as CodeModeApi from "./api.js"

import { makeGlobalNode } from "@kaos-code/util/effect/app-node"
import { Context, Effect, Layer } from "effect"

export interface Interface {
  readonly fetch: (request: Request) => Effect.Effect<Response, Error>
}

/** Sends a Code Mode `kaos-code://` request to this process's KAOS Code API. The server provides the real one. */
export class Service extends Context.Service<Service, Interface>()("@kaos-code/CodeModeApi") {}

const failing = (message: string): Interface => ({ fetch: () => Effect.fail(new Error(message)) })

export const unavailable = failing("kaos-code:// URLs are unavailable in this environment.")

export const disabled = failing(
  'kaos-code:// URLs are off. In a local or dev build, enable them with KAOS_CODE_FLAGS=kaos_code_api or "experimental": { "kaos_code_api": true }.',
)

export const node = makeGlobalNode({
  service: Service,
  layer: Layer.succeed(Service, unavailable),
  deps: [],
})

/**
 * The API path and query an `kaos-code:///api/...` URL names, with `/api/session/current` naming the calling session.
 * Only that form is accepted: no host (which keeps `kaos-code://<host>/` free for reaching another server later) and
 * nothing outside `/api/`.
 */
export function path(raw: string, sessionID: string) {
  const parsed = URL.parse(raw)
  if (!parsed || !raw.startsWith("kaos-code:///") || !parsed.pathname.startsWith("/api/"))
    return Effect.fail(
      new TypeError(`Invalid kaos-code URI "${raw}": use kaos-code:///api/..., for example "kaos-code:///api/session".`),
    )
  const pathname = parsed.pathname.replace(/^\/api\/session\/current(?=\/|$)/, `/api/session/${sessionID}`)
  return Effect.succeed(`${pathname}${parsed.search}`)
}
