import { describe, expect } from "bun:test"
import { Effect, Layer } from "effect"
import { Database } from "@kaos-code/core/database/database"
import { AppNodeBuilder } from "@kaos-code/core/effect/app-node-builder"
import { LayerNode } from "@kaos-code/util/effect/layer-node"
import { Bus } from "@kaos-code/core/bus"
import { Location } from "@kaos-code/core/location"
import { Project } from "@kaos-code/core/project"
import { AbsolutePath } from "@kaos-code/core/schema"
import { Session } from "@kaos-code/core/session"
import { SessionProjector } from "@kaos-code/core/session/projector"
import { SessionExecution } from "@kaos-code/core/session/execution"
import { SessionStore } from "@kaos-code/core/session/store"
import { testEffect } from "./lib/effect"
import { globalProjectNode } from "./lib/project"

const location = Location.Ref.make({ directory: AbsolutePath.make("/project") })
const awaited: Session.ID[] = []
const execution = Layer.mock(SessionExecution.Service, {
  awaitIdle: (sessionID) => Effect.sync(() => awaited.push(sessionID)),
})
const it = testEffect(
  AppNodeBuilder.build(
    LayerNode.group([Database.node, Bus.node, SessionProjector.node, SessionStore.node, Session.node]),
    [Project.node.replace(globalProjectNode), SessionExecution.node.replace(execution)],
  ),
)

describe("Session.wait", () => {
  it.effect("delegates to SessionExecution.awaitIdle", () =>
    Effect.gen(function* () {
      awaited.length = 0
      const sessions = yield* Session.Service
      const session = yield* sessions.create({ location })

      yield* sessions.wait(session.id)

      expect(awaited).toEqual([session.id])
    }),
  )
})
