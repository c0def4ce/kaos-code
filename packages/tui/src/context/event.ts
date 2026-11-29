import type { KaosCodeEvent } from "@kaos-code/client"
import { useClient } from "./client"

type EventMetadata = {
  directory: string | undefined
}
type KaosCodeEventMap = { [Type in KaosCodeEvent["type"]]: Extract<KaosCodeEvent, { type: Type }> }

export function useEvent() {
  const client = useClient()

  function subscribe(handler: (event: KaosCodeEvent, metadata: EventMetadata) => void) {
    return client.event.listen(({ details }) => {
      if (details.type === "server.connected") return
      handler(details, { directory: details.location?.directory })
    })
  }

  function on<T extends KaosCodeEvent["type"]>(
    type: T,
    handler: (event: KaosCodeEventMap[T], metadata: EventMetadata) => void,
  ) {
    return client.event.on(type, (event) => {
      handler(event, { directory: event.location?.directory })
    })
  }

  return {
    subscribe,
    on,
  }
}
