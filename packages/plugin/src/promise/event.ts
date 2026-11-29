import type { KaosCodeEvent } from "@kaos-code/client"
import type { SelectedEvent, SubscribeOptions } from "@kaos-code/client/promise/api"

// Space events go only to event stream subscribers of their space, never to plugins.
type EventType = Exclude<KaosCodeEvent["type"], "server.connected" | `experimental.space.${string}`>

export interface EventDomain {
  readonly subscribe: <Type extends EventType = EventType>(
    options?: SubscribeOptions<Type>,
  ) => AsyncIterable<SelectedEvent<KaosCodeEvent, Type>>
}
