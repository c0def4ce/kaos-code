import { NodeServices } from "@effect/platform-node"
import { expect, test } from "bun:test"
import { Console, Effect, Option, Stdio } from "effect"
import { Commands, Server } from "../src/commands/commands"
import { noLoginMethodsMessage } from "../src/commands/handlers/auth/login"
import { formatRuntimeStatus, localRuntimeIDs, selectRuntimes } from "../src/commands/handlers/local"
import { Runtime } from "../src/framework/runtime"

test("local is listed and parses an optional runtime", async () => {
  const [help, parsed] = await Promise.all([run(["--help"]), run(["local", "ollama"])])
  expect(help).toMatch(/^\s+local\s/m)
  expect(parsed).toEqual([{ input: { provider: Option.some("ollama") }, server: Option.none() }])
})

test("local parses with no runtime", async () => {
  expect(await run(["local"])).toEqual([{ input: { provider: Option.none() }, server: Option.none() }])
})

test("selectRuntimes only accepts known runtimes", () => {
  expect(localRuntimeIDs).toEqual(["ollama", "lmstudio", "vllm"])
  expect(selectRuntimes("lmstudio")?.map((runtime) => runtime.id)).toEqual(["lmstudio"])
  expect(selectRuntimes()?.map((runtime) => runtime.id)).toEqual([...localRuntimeIDs])
  expect(selectRuntimes("unknown")).toBeUndefined()
})

test("runtime status reports discovery, reachability and remote setup", () => {
  const [ollama] = selectRuntimes("ollama") ?? []
  if (!ollama) throw new Error("missing ollama runtime")
  expect(formatRuntimeStatus(ollama, ["ollama/qwen3:8b"], true)).toContain("ollama/qwen3:8b")
  expect(formatRuntimeStatus(ollama, [], false)).toContain("ollama serve")
  expect(formatRuntimeStatus(ollama, [], false)).toContain("providers.ollama.settings.baseURL")
})

test("login errors point local runtimes to the diagnostic command", () => {
  expect(noLoginMethodsMessage("ollama", "Ollama")).toContain("run kaos-code local")
  expect(noLoginMethodsMessage("openai", "OpenAI")).not.toContain("run kaos-code local")
})

async function run(args: ReadonlyArray<string>) {
  const pages: string[] = []
  const calls: Array<{ input: unknown; server: unknown }> = []
  const capture = async () => ({
    default: (input: unknown) =>
      Effect.gen(function* () {
        calls.push({ input, server: yield* Effect.serviceOption(Server).pipe(Effect.map(Option.flatten)) })
      }),
  })
  await Effect.runPromise(
    Runtime.run(Commands, [{ spec: Commands.commands.local.spec, load: capture }], { version: "test" }).pipe(
      Effect.provideService(
        Console.Console,
        Object.assign(Object.create(console), { log: (page: string) => pages.push(page) }),
      ),
      Effect.provide(Stdio.layerTest({ args: Effect.succeed(args) })),
      Effect.provide(NodeServices.layer),
    ),
  )
  return args.includes("--help") ? pages.join("\n") : calls
}
