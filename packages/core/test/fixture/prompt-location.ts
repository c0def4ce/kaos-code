import type { FileSystem } from "@kaos-code/core/filesystem"
import { Bus } from "@kaos-code/core/bus"
import { Image } from "@kaos-code/core/image"
import { LocationServiceMap } from "@kaos-code/core/location-service-map"
import type { LocationServices } from "@kaos-code/core/location-services"
import { Plugin } from "@kaos-code/core/plugin"
import { PluginHooks } from "@kaos-code/core/plugin/hooks"
import { Skill } from "@kaos-code/core/skill"
import type { Location } from "@kaos-code/schema/location"
import { makeGlobalNode } from "@kaos-code/util/effect/app-node"
import { LayerNode } from "@kaos-code/util/effect/layer-node"
import { Effect, Layer } from "effect"

// Plain-prompt unit fixtures use virtual directories.
export const promptLocationNode = makeGlobalNode({
  service: LocationServiceMap.Service,
  layer: Layer.effect(
    LocationServiceMap.Service,
    Effect.gen(function* () {
      const bus = yield* Bus.Service
      return yield* LocationServiceMap.make(
        (_ref: Location.Ref) =>
          LayerNode.compile(LayerNode.group([PluginHooks.node, Image.node, Skill.node, Plugin.node]), {
            replacements: [
              Bus.node.replace(Layer.succeed(Bus.Service, bus)),
              Plugin.node.replace(Layer.mock(Plugin.Service, { awaitActivation: Effect.void })),
            ],
          }) as unknown as Layer.Layer<LocationServices, FileSystem.DirectoryNotFoundError>,
      )
    }),
  ),
  deps: [Bus.node],
})
