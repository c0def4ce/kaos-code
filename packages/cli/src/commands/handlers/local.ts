import { Effect, Option } from "effect"
import { EOL } from "node:os"
import { Commands } from "../commands"
import { Runtime } from "../../framework/runtime"
import { waitForPlugins } from "../../services/plugin-startup"
import { createClient, location, request } from "./auth/shared"

const runtimes = [
  {
    id: "ollama",
    name: "Ollama",
    url: "http://127.0.0.1:11434/api/tags",
    start: "ollama serve",
    model: "ollama pull <model>",
    baseURL: "http://127.0.0.1:11434/v1",
  },
  {
    id: "lmstudio",
    name: "LM Studio",
    url: "http://127.0.0.1:1234/api/v1/models",
    start: "Start the LM Studio server",
    model: "Download a model in LM Studio",
    baseURL: "http://127.0.0.1:1234/v1",
  },
  {
    id: "vllm",
    name: "vLLM",
    url: "http://127.0.0.1:8000/health",
    start: "vllm serve <model>",
    model: "Load a model with vllm serve",
    baseURL: "http://127.0.0.1:8000/v1",
  },
] as const

export type LocalRuntimeID = (typeof runtimes)[number]["id"]
export const localRuntimeIDs: ReadonlyArray<LocalRuntimeID> = runtimes.map((runtime) => runtime.id)

export function selectRuntimes(requested?: string) {
  if (requested && !localRuntimeIDs.includes(requested as LocalRuntimeID)) return undefined
  return requested ? runtimes.filter((runtime) => runtime.id === requested) : runtimes
}

export function formatRuntimeStatus(
  runtime: (typeof runtimes)[number],
  discovered: ReadonlyArray<string>,
  reachable: boolean,
) {
  const lines = [
    `${runtime.name} (${runtime.id})`,
    `  status: ${reachable ? `${runtime.url} reachable` : `${runtime.url} unreachable`}`,
    `  models: ${discovered.length > 0 ? discovered.join(", ") : "none discovered"}`,
  ]
  if (!reachable)
    lines.push(
      `  start: ${runtime.start}`,
      `  model: ${runtime.model}`,
      `  remote: set providers.${runtime.id}.settings.baseURL to ${runtime.baseURL} in kaos-code.json`,
    )
  return lines.join(EOL)
}

const probe = (url: string) =>
  Effect.tryPromise({
    try: () => fetch(url, { signal: AbortSignal.timeout(1500) }).then((response) => response.ok),
    catch: () => false,
  })

export default Runtime.handler(
  Commands.commands.local,
  Effect.fn("cli.local")(function* (input) {
    const requested = Option.getOrUndefined(input.provider)
    const selected = selectRuntimes(requested)
    if (!selected)
      return yield* Effect.fail(
        new Error(`Unknown local runtime "${requested}". Choose one of ${localRuntimeIDs.join(", ")}.`),
      )

    const client = yield* createClient()
    yield* waitForPlugins(client, location.directory)
    const response = yield* request((signal) => client.model.list({ location }, { signal }))
    const statuses = yield* Effect.forEach(selected, (runtime) => {
      const discovered = response.data
        .filter((model) => model.providerID === runtime.id)
        .map((model) => `${model.providerID}/${model.id}`)
        .toSorted((a, b) => a.localeCompare(b))
      return probe(runtime.url).pipe(Effect.map((reachable) => formatRuntimeStatus(runtime, discovered, reachable)))
    })
    process.stdout.write(`${statuses.join(EOL + EOL)}${EOL}`)
    process.stdout.write(`Next: run kaos-code models or use /models to select a discovered model.${EOL}`)
  }),
)
