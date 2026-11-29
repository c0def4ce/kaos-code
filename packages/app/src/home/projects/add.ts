import type { LocationRef } from "@kaos-code/client/promise"
import { ServerConnection } from "@/runtime/server/registry"
import { type ServerCtx, useGlobal } from "@/runtime/server/runtime"
import type { Project } from "@/runtime/server/types"
import { homeProjectDirectories } from "@/shell/layout/helpers"
import { useDirectoryPicker } from "@/workspaces/selection/picker"

export async function addProjects(context: ServerCtx, directories: string[]) {
  const projects = await Promise.all(directories.map((directory) => context.projects.add(directory)))

  // Additions finish in any order; the first directory is the one the caller opens.
  if (projects[0]) context.projects.touch(projects[0].worktree)

  return projects[0]
}

/** One picker and registration path for every "add project" entry point. */
export function useAddProjects() {
  const global = useGlobal()
  const pickDirectory = useDirectoryPicker()

  return (input: {
    server: ServerConnection.Any
    title: string
    location?: LocationRef
    multiple?: boolean
    onAdded?: (project: Project, directories: string[]) => void
  }) =>
    pickDirectory({
      server: input.server,
      title: input.title,
      location: input.location,
      multiple: input.multiple,
      onSelect: (result) => {
        const directories = homeProjectDirectories(result)

        if (!directories.length) return
        const context = global.serverCtx(ServerConnection.key(input.server))

        if (!context) return
        void addProjects(context, directories).then((project) => {
          if (project) input.onAdded?.(project, directories)
        })
      },
    })
}
