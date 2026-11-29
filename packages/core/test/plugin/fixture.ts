import { Agent } from "@kaos-code/core/agent"
import { App } from "@kaos-code/core/app"
import { Artifact } from "@kaos-code/core/artifact"
import { BlobStore } from "@kaos-code/core/blob-store"
import { AISDK } from "@kaos-code/core/aisdk"
import { Automation } from "@kaos-code/core/automation"
import { Command } from "@kaos-code/core/command"
import { Config } from "@kaos-code/core/config"
import { Credential } from "@kaos-code/core/credential"
import { Database } from "@kaos-code/core/database/database"
import { Environment } from "@kaos-code/core/environment/index"
import { FileAccess } from "@kaos-code/core/file-access"
import { Flag } from "@kaos-code/core/flag"
import { LayerNodePlatform } from "@kaos-code/util/effect/app-node-platform"
import { AppProcess } from "@kaos-code/util/process"
import { LayerNode } from "@kaos-code/util/effect/layer-node"
import { Bus } from "@kaos-code/core/bus"
import { FileSystem } from "@kaos-code/core/filesystem"
import { FSUtil } from "@kaos-code/util/fs-util"
import { Global } from "@kaos-code/util/global"
import { Form } from "@kaos-code/core/form"
import { Generate } from "@kaos-code/core/generate"
import { InstructionDiscovery } from "@kaos-code/core/instruction-discovery"
import { Integration } from "@kaos-code/core/integration"
import { Job } from "@kaos-code/core/job"
import { KV } from "@kaos-code/core/kv"
import { Location } from "@kaos-code/core/location"
import { Mcp } from "@kaos-code/core/mcp/index"
import { Model } from "@kaos-code/core/model"
import { ModelsDev } from "@kaos-code/core/models-dev"
import { Npm } from "@kaos-code/util/npm"
import { Plugin } from "@kaos-code/core/plugin"
import { PluginHooks } from "@kaos-code/core/plugin/hooks"
import { Provider } from "@kaos-code/core/provider"
import { Session } from "@kaos-code/core/session"
import { SessionInbox } from "@kaos-code/core/session/inbox"
import { SharedCache } from "@kaos-code/core/shared-cache"
import { InstructionEntry } from "@kaos-code/core/session/instruction-entry"
import { PersistentPty } from "@kaos-code/core/persistent-pty"
import { LocationServiceMap } from "@kaos-code/core/location-service-map"
import { AppNodeBuilder } from "@kaos-code/core/effect/app-node-builder"
import { Permission } from "@kaos-code/core/permission"
import { Reference } from "@kaos-code/core/reference"
import { Rpc } from "@kaos-code/core/rpc"
import { Skill } from "@kaos-code/core/skill"
import { SkillDiscovery } from "@kaos-code/core/skill/discovery"
import { Watcher } from "@kaos-code/core/filesystem/watcher"
import { Tool } from "@kaos-code/core/tool"
import { Vcs } from "@kaos-code/core/vcs"
import { VideoGeneration } from "@kaos-code/core/video-generation"
import { WebSearch } from "@kaos-code/core/websearch"
import { Worktree } from "@kaos-code/core/worktree"
import { WorktreeStrategies } from "@kaos-code/core/worktree/strategies"
import { Effect, Layer } from "effect"
import { tempLocationLayer } from "../fixture/location"
import { emptyMcpLayer } from "../fixture/mcp"
import { offlineModels } from "../fixture/models"

const npmLayer = Layer.succeed(
  Npm.Service,
  Npm.Service.of({
    add: (name) => Effect.succeed({ directory: "", name }),
    resolve: (name) => Effect.succeed({ directory: "", name }),
    check: () => Effect.succeed(false),
    update: (name) => Effect.succeed({ directory: "", name }),
    follows: () => Effect.succeed(false),
    reject: () => Effect.succeed(false),
    which: () => Effect.undefined,
  }),
)

const generateLayer = Layer.succeed(
  Generate.Service,
  Generate.Service.of({
    text: () => Effect.succeed(""),
    image: () => Effect.die("unused"),
    decisions: () => Effect.die("unused"),
    video: {
      start: () => Effect.die("unused"),
      status: () => Effect.die("unused"),
      result: () => Effect.die("unused"),
      cancel: () => Effect.die("unused"),
    },
  }),
)

const configLayer = Config.testLayer()

const permissionLayer = Layer.succeed(
  Permission.Service,
  Permission.Service.of({
    close: Effect.void,
    ask: (input) => Effect.succeed({ id: input.id ?? Permission.ID.create(), effect: "ask" }),
    assert: () => Effect.void,
    assertNotDenied: () => Effect.void,
    allows: () => Effect.succeed(false),
    reply: () => Effect.void,
    get: () => Effect.succeed(undefined),
    forSession: () => Effect.succeed([]),
    list: () => Effect.succeed([]),
    nested: () => Effect.void,
  }),
)

export const makePluginTestLayer = (
  permission = permissionLayer,
  generate = generateLayer,
  replacements: LayerNode.Replacements = [],
) =>
  AppNodeBuilder.build(
    LayerNode.group([
      App.node,
      AppProcess.node,
      FileSystem.node,
      FSUtil.node,
      Location.node,
      Npm.node,
      Credential.node,
      Config.node,
      Flag.node,
      Database.node,
      Environment.node,
      FileAccess.node,
      Global.node,
      Bus.node,
      Form.node,
      Generate.node,
      LayerNodePlatform.httpClient,
      Plugin.node,
      Agent.node,
      Artifact.node,
      AISDK.node,
      Automation.node,
      BlobStore.node,
      Provider.node,
      Model.node,
      ModelsDev.node,
      Command.node,
      InstructionDiscovery.node,
      Integration.node,
      Job.node,
      KV.node,
      Mcp.node,
      SessionInbox.node,
      Session.node,
      SharedCache.node,
      InstructionEntry.node,
      PersistentPty.node,
      LocationServiceMap.node,
      Permission.node,
      PluginHooks.node,
      Reference.node,
      Rpc.node,
      Skill.node,
      SkillDiscovery.node,
      Tool.node,
      Vcs.node,
      VideoGeneration.node,
      Watcher.node,
      WebSearch.node,
      Worktree.node,
      WorktreeStrategies.node,
    ]),
    [
      Location.node.replace(tempLocationLayer),
      Npm.node.replace(npmLayer),
      Config.node.replace(configLayer),
      Mcp.node.replace(emptyMcpLayer),
      Generate.node.replace(generate),
      Permission.node.replace(permission),
      offlineModels,
      ...replacements,
    ],
  ).pipe(Layer.provideMerge(configLayer))

export const PluginTestLayer = makePluginTestLayer()
