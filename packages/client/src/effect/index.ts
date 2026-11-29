// TODO: Keep additional network capabilities inside Schema and Protocol as the client grows; /effect must never import
// Core or Server. Preserve these datatype exports so internal model reorganizations do not require caller migrations.
import type { Effect } from "effect"
import type { KaosCode } from "./client.js"

export * from "./generated/index"
export { KaosCode } from "./client.js"
export type {
  AgentApi,
  AppApi,
  CommandApi,
  ConfigApi,
  EventApi,
  IntegrationApi,
  ModelApi,
  PluginApi,
  ProviderApi,
  ReferenceApi,
  RpcApi,
  RpcClient,
  WebSearchApi,
  SessionApi,
  SkillApi,
} from "./api.js"
export { Agent } from "@kaos-code/schema/agent"
export { Command } from "@kaos-code/schema/command"
export { Config } from "@kaos-code/schema/config"
export { Credential } from "@kaos-code/schema/credential"
export { Event } from "@kaos-code/schema/event"
export { EventLog } from "@kaos-code/schema/event-log"
export { FileSystem } from "@kaos-code/schema/filesystem"
export { Form } from "@kaos-code/schema/form"
export { Integration } from "@kaos-code/schema/integration"
export { Location } from "@kaos-code/schema/location"
export { Model } from "@kaos-code/schema/model"
export { Permission } from "@kaos-code/schema/permission"
export { PermissionSaved } from "@kaos-code/schema/permission-saved"
export { Project } from "@kaos-code/schema/project"
export { Worktree } from "@kaos-code/schema/worktree"
export { Vcs } from "@kaos-code/schema/vcs"
export { Provider } from "@kaos-code/schema/provider"
export { Pty } from "@kaos-code/schema/pty"
export { Question } from "@kaos-code/schema/question"
export { Reference } from "@kaos-code/schema/reference"
export { WebSearch } from "@kaos-code/schema/websearch"
export { AbsolutePath, RelativePath } from "@kaos-code/schema/schema"
export { Session } from "@kaos-code/schema/session"
export { SessionInbox } from "@kaos-code/schema/session-inbox"
export { SessionMessage } from "@kaos-code/schema/session-message"
export { Skill } from "@kaos-code/schema/skill"
export { Prompt } from "@kaos-code/schema/prompt"
export { PromptInput } from "@kaos-code/schema/prompt-input"
export type { KaosCodeEvent } from "@kaos-code/protocol/groups/event"
export type KaosCodeClient = Effect.Success<ReturnType<typeof KaosCode.make>>
