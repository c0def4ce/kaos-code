import { CodeModeTool } from "@kaos-code/core/codemode/tool"
import { AppNodeBuilder } from "@kaos-code/core/effect/app-node-builder"
import { Environments } from "@kaos-code/core/environment/environments"
import { Environment } from "@kaos-code/core/environment/index"
import { FileAccess } from "@kaos-code/core/file-access"
import { FileMutation } from "@kaos-code/core/file-mutation"
import { FileWrite } from "@kaos-code/core/file-write"
import { Flag } from "@kaos-code/core/flag"
import { Formatter } from "@kaos-code/core/formatter"
import { Location } from "@kaos-code/core/location"
import { Machines } from "@kaos-code/core/machine/machines"
import { Permission } from "@kaos-code/core/permission"
import { AbsolutePath } from "@kaos-code/core/schema"
import { LayerNode } from "@kaos-code/util/effect/layer-node"
import { Effect, Layer } from "effect"
import { permissionLayer } from "../lib/permission"
import { type EnvironmentFilesTransform, hostEnvironmentLayer, transformEnvironmentFiles } from "./environment"
import { location } from "./location"

/** What a session at `directory` gives Code Mode with `full_codemode`: its Location and file services on the host. */
export const codeModeServices = (
  directory: string,
  permission: Partial<Permission.Interface> = { assert: () => Effect.void },
  formatter: Formatter.Interface["file"] = () => Effect.succeed(false),
  files?: EnvironmentFilesTransform,
) =>
  Effect.runSync(
    CodeModeTool.services.pipe(
      Effect.provide(
        AppNodeBuilder.build(
          LayerNode.group([Environment.node, FileAccess.node, FileMutation.node, FileWrite.node, Location.node]),
          [
            Environment.node.replace(files ? transformEnvironmentFiles(files) : hostEnvironmentLayer),
            Location.node.replace(
              Layer.succeed(
                Location.Service,
                Location.Service.of(location({ directory: AbsolutePath.make(directory) })),
              ),
            ),
            Formatter.node.replace(Layer.mock(Formatter.Service, { file: formatter })),
            Flag.node.replace(
              Layer.mock(Flag.Service, {
                enabled: () => Effect.succeed(false),
                current: () => Flag.resolve({ entries: [], channel: "release" }),
              }),
            ),
            Machines.node.replace(
              Layer.mock(Machines.Service, {
                get: (id) => Effect.fail(new Machines.NotFound({ machine: id })),
              }),
            ),
            Environments.node.replace(
              Layer.mock(Environments.Service, {
                lookup: (id) => Effect.fail(new Machines.NotFound({ machine: id })),
                ready: () => Effect.succeed(true),
              }),
            ),
            Permission.node.replace(permissionLayer(permission)),
          ],
        ),
      ),
    ),
  )
