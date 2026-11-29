export * as KaosCodeWorkerd from "./workerd"

import { PromiseSdk } from "./internal/promise"
import { WorkerdProfile } from "./internal/workerd"
import type { LogOptions } from "./logging"
import { KaosCode } from "./kaos-code"

export type Configuration = WorkerdProfile.Configuration

export interface CreateOptions extends WorkerdProfile.Options {
  readonly log?: LogOptions
  readonly plugins?: KaosCode.CreateOptions["plugins"]
  readonly instances?: KaosCode.CreateOptions["instances"]
}

export type Interface = KaosCode.Interface & {
  /** Suspends any workspaces past their idle threshold; call from the Durable Object's `alarm()` method. */
  readonly alarm: () => Promise<void>
}

/**
 * Boots the embedded kaos-code SDK on the workerd runtime profile: the full
 * application graph inside a Cloudflare Durable Object, with the database on
 * the injected `DurableObjectStorage` SQLite and every intentionally-local
 * service replaced or disabled (see `ServerWorkerd.replacements`).
 *
 * Suspended Sessions resume on boot (as on every runtime) because a Durable
 * Object can be evicted mid-turn with no teardown; the write-ahead execution
 * claim marks the turn and the boot-time sweep replays it.
 *
 * Forward the Durable Object's `alarm()` lifecycle method to `kaosCode.alarm()`
 * so idle remote workspaces suspend while the Durable Object hibernates at
 * zero idle cost.
 *
 * Returns the same typed `KaosCode.Interface` as `KaosCode.create` plus
 * `alarm()` — typed session operations plus the live `events.subscribe()`
 * stream — served over an in-process fetch transport, so no request leaves the
 * isolate.
 */
export const create = async (options: CreateOptions): Promise<Interface> => {
  const profile = WorkerdProfile.make(options)
  const created = await PromiseSdk.createWithHost(
    { ...profile.options, log: options.log, plugins: options.plugins, instances: options.instances },
    { overrides: profile.replacements },
  )
  return {
    ...created.sdk,
    alarm: async () => {
      await created.host.runtime.runPromise(created.host.workspace.suspendIdle())
    },
  }
}
