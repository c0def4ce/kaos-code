export * as KaosCodeWorkerd from "./workerd"

import { Effect, Layer } from "effect"
import type { Config, Scope } from "effect"
import { EffectSdk } from "../internal/effect"
import { WorkerdProfile } from "../internal/workerd"
import { KaosCode } from "./kaos-code"

export type Configuration = WorkerdProfile.Configuration

export interface CreateOptions<R = never> extends WorkerdProfile.Options {
  readonly log?: KaosCode.CreateOptions["log"]
  readonly plugins?: KaosCode.CreateOptions["plugins"]
  readonly workspaceProviders?: KaosCode.CreateOptions["workspaceProviders"]
  readonly instances?: KaosCode.CreateOptions<R>["instances"]
}

export type Interface = KaosCode.Interface & {
  /** Suspends any workspaces past their idle threshold; run from the Durable Object's `alarm()` method. */
  readonly alarm: Effect.Effect<void>
}

export const create = <R = never>(
  options: CreateOptions<R>,
): Effect.Effect<Interface, Config.ConfigError | Error, Scope.Scope | R> => {
  const profile = WorkerdProfile.make(options)
  return EffectSdk.create(
    {
      ...profile.options,
      log: options.log,
      plugins: options.plugins,
      workspaceProviders: options.workspaceProviders,
      instances: options.instances,
    },
    { overrides: profile.replacements },
  ).pipe(
    Effect.map((kaosCode) => ({
      ...kaosCode,
      alarm: Effect.asVoid(kaosCode.workspace.suspendIdle()),
    })),
  )
}

export const layer = <R = never>(
  options: CreateOptions<R>,
): Layer.Layer<KaosCode.Service, Config.ConfigError | Error, Exclude<R, Scope.Scope>> =>
  Layer.effect(KaosCode.Service, create(options))

export type Requirements = Scope.Scope
