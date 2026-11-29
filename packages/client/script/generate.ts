import { NodeFileSystem } from "@effect/platform-node"
import { compile, emitEffectImported, emitEffectShape, emitPromise, write } from "@kaos-code/httpapi-codegen"
import {
  ClientApi,
  clientNamespace,
  deprecatedClientPaths,
  effectOmitEndpoints,
  groupNames,
  promiseOmitEndpoints,
} from "@kaos-code/protocol/client"
import { Agent } from "@kaos-code/schema/agent"
import { Artifact } from "@kaos-code/schema/artifact"
import { Automation } from "@kaos-code/schema/automation"
import { Command } from "@kaos-code/schema/command"
import { Config } from "@kaos-code/schema/config"
import { Credential } from "@kaos-code/schema/credential"
import { Event } from "@kaos-code/schema/event"
import { EventLog } from "@kaos-code/schema/event-log"
import { FileDiff } from "@kaos-code/schema/file-diff"
import { FileSystem } from "@kaos-code/schema/filesystem"
import { Form } from "@kaos-code/schema/form"
import { Generate } from "@kaos-code/schema/generate"
import { Instruction } from "@kaos-code/schema/instruction"
import { InstructionEntry } from "@kaos-code/schema/instruction-entry"
import { Integration } from "@kaos-code/schema/integration"
import { Job } from "@kaos-code/schema/job"
import { Location } from "@kaos-code/schema/location"
import { Mcp } from "@kaos-code/schema/mcp"
import { Model } from "@kaos-code/schema/model"
import { Money } from "@kaos-code/schema/money"
import { Permission } from "@kaos-code/schema/permission"
import { PermissionSaved } from "@kaos-code/schema/permission-saved"
import { Plugin } from "@kaos-code/schema/plugin"
import { Project } from "@kaos-code/schema/project"
import { Worktree } from "@kaos-code/schema/worktree"
import { AgentAttachment, FileAttachment, Prompt, PromptMention } from "@kaos-code/schema/prompt"
import { PromptInput } from "@kaos-code/schema/prompt-input"
import { Provider } from "@kaos-code/schema/provider"
import { Pty } from "@kaos-code/schema/pty"
import { Push } from "@kaos-code/schema/push"
import { PtyTicket } from "@kaos-code/schema/pty-ticket"
import { Question } from "@kaos-code/schema/question"
import { Reference } from "@kaos-code/schema/reference"
import { AbsolutePath, RelativePath } from "@kaos-code/schema/schema"
import { Session } from "@kaos-code/schema/session"
import { SessionMessage } from "@kaos-code/schema/session-message"
import { SessionInbox } from "@kaos-code/schema/session-inbox"
import { Shell } from "@kaos-code/schema/shell"
import { Skill } from "@kaos-code/schema/skill"
import { Snapshot } from "@kaos-code/schema/snapshot"
import { UsageLimits } from "@kaos-code/schema/usage-limits"
import { Vcs } from "@kaos-code/schema/vcs"
import { WebSearch } from "@kaos-code/schema/websearch"
import { Workspace } from "@kaos-code/schema/workspace"
import { Effect, Schema } from "effect"
import { fileURLToPath } from "url"

const promiseContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: promiseOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectContract = compile(ClientApi, {
  groupNames,
  omitEndpoints: effectOmitEndpoints,
  namespace: clientNamespace,
  aliases: deprecatedClientPaths,
})
const effectTypeReferences = [
  ...namespaceTypes("Agent", "@kaos-code/schema/agent", Agent),
  ...namespaceTypes("Artifact", "@kaos-code/schema/artifact", Artifact),
  ...namespaceTypes("Automation", "@kaos-code/schema/automation", Automation),
  ...namespaceTypes("Command", "@kaos-code/schema/command", Command),
  ...namespaceTypes("Config", "@kaos-code/schema/config", Config),
  ...namespaceTypes("Credential", "@kaos-code/schema/credential", Credential),
  ...namespaceTypes("Event", "@kaos-code/schema/event", Event),
  ...namespaceTypes("EventLog", "@kaos-code/schema/event-log", EventLog),
  ...namespaceTypes("FileDiff", "@kaos-code/schema/file-diff", FileDiff),
  ...namespaceTypes("FileSystem", "@kaos-code/schema/filesystem", FileSystem),
  ...namespaceTypes("Form", "@kaos-code/schema/form", Form),
  ...namespaceTypes("Generate", "@kaos-code/schema/generate", Generate),
  ...namespaceTypes("Instruction", "@kaos-code/schema/instruction", Instruction),
  ...namespaceTypes("InstructionEntry", "@kaos-code/schema/instruction-entry", InstructionEntry),
  ...namespaceTypes("Integration", "@kaos-code/schema/integration", Integration),
  ...namespaceTypes("Job", "@kaos-code/schema/job", Job),
  typeReference("Location.PublicRef", "@kaos-code/schema/location", Location.PublicRef),
  typeReference("Location.PublicInfo", "@kaos-code/schema/location", Location.PublicInfo),
  ...namespaceTypes("Mcp", "@kaos-code/schema/mcp", Mcp),
  ...namespaceTypes("Model", "@kaos-code/schema/model", Model),
  ...namespaceTypes("Money", "@kaos-code/schema/money", Money),
  ...namespaceTypes("Permission", "@kaos-code/schema/permission", Permission),
  ...namespaceTypes("PermissionSaved", "@kaos-code/schema/permission-saved", PermissionSaved),
  ...namespaceTypes("Plugin", "@kaos-code/schema/plugin", Plugin),
  ...namespaceTypes("Project", "@kaos-code/schema/project", Project),
  ...namespaceTypes("Worktree", "@kaos-code/schema/worktree", Worktree),
  ...namespaceTypes("PromptInput", "@kaos-code/schema/prompt-input", PromptInput),
  ...namespaceTypes("Provider", "@kaos-code/schema/provider", Provider),
  ...namespaceTypes("Pty", "@kaos-code/schema/pty", Pty),
  ...namespaceTypes("Push", "@kaos-code/schema/push", Push),
  ...namespaceTypes("PtyTicket", "@kaos-code/schema/pty-ticket", PtyTicket),
  ...namespaceTypes("Question", "@kaos-code/schema/question", Question),
  ...namespaceTypes("Reference", "@kaos-code/schema/reference", Reference),
  ...namespaceTypes("Session", "@kaos-code/schema/session", Session),
  ...namespaceTypes("SessionMessage", "@kaos-code/schema/session-message", SessionMessage),
  ...namespaceTypes("SessionInbox", "@kaos-code/schema/session-inbox", SessionInbox),
  ...namespaceTypes("Shell", "@kaos-code/schema/shell", Shell),
  ...namespaceTypes("Skill", "@kaos-code/schema/skill", Skill),
  ...namespaceTypes("Snapshot", "@kaos-code/schema/snapshot", Snapshot),
  ...namespaceTypes("UsageLimits", "@kaos-code/schema/usage-limits", UsageLimits),
  ...namespaceTypes("Vcs", "@kaos-code/schema/vcs", Vcs),
  ...namespaceTypes("WebSearch", "@kaos-code/schema/websearch", WebSearch),
  ...namespaceTypes("Workspace", "@kaos-code/schema/workspace", Workspace),
  typeReference("Prompt", "@kaos-code/schema/prompt", Prompt),
  typeReference("PromptMention", "@kaos-code/schema/prompt", PromptMention),
  typeReference("FileAttachment", "@kaos-code/schema/prompt", FileAttachment),
  typeReference("AgentAttachment", "@kaos-code/schema/prompt", AgentAttachment),
  typeReference("AbsolutePath", "@kaos-code/schema/schema", AbsolutePath),
  typeReference("RelativePath", "@kaos-code/schema/schema", RelativePath),
]

await Effect.runPromise(
  Effect.all(
    [
      write(
        emitPromise(promiseContract, {
          mutableOutputs: true,
        }),
        fileURLToPath(new URL("../src/promise/generated", import.meta.url)),
      ),
      write(
        emitEffectImported(effectContract, {
          module: "../../contract",
          api: "ClientApi",
          shapeModule: "../api/api.js",
        }),
        fileURLToPath(new URL("../src/effect/generated", import.meta.url)),
      ),
      write(
        emitEffectShape(effectContract, {
          typeReferences: effectTypeReferences,
          outputTypes: {
            "event.subscribe": {
              name: "KaosCodeEvent",
              import: 'import type { KaosCodeEvent } from "@kaos-code/protocol/groups/event"',
            },
          },
        }),
        fileURLToPath(new URL("../src/effect/api", import.meta.url)),
      ),
    ],
    { concurrency: 3, discard: true },
  ).pipe(Effect.provide(NodeFileSystem.layer)),
)

function namespaceTypes(namespace: string, module: string, values: object) {
  return Object.entries(values).flatMap(([name, schema]) =>
    Schema.isSchema(schema) ? [typeReference(`${namespace}.${name}`, module, schema)] : [],
  )
}

function typeReference(name: string, module: string, schema: Schema.Top) {
  return {
    schema,
    name,
    import: `import type { ${name.split(".")[0]} } from ${JSON.stringify(module)}`,
  }
}
