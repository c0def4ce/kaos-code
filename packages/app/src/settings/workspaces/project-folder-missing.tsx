import { Button } from "@kaos-code/ui/button"
import { Icon } from "@kaos-code/ui/icon"
import { Show } from "solid-js"
import { useAddProjects } from "@/home/projects/add"
import { useLanguage } from "@/runtime/i18n/language"
import { useServer } from "@/runtime/server/current"
import { ServerConnection, useServers } from "@/runtime/server/registry"
import { useSettingsSurface } from "@/settings/surface"
import type { LocalProject } from "@/shell/state/layout"
import { useWorkspaceLocation } from "@/workspaces/location"
import "./project.css"

export function ProjectFolderMissing(props: { project: LocalProject }) {
  const language = useLanguage()
  const location = useWorkspaceLocation()
  const server = useServer()
  const servers = useServers()
  const surface = useSettingsSurface()
  const add = useAddProjects()

  const choose = () =>
    add({
      server: server.conn,
      title: language.t("command.project.open"),
      onAdded: (project) => {
        // The missing directory may not resolve yet, so touch the known project by id as well.
        servers.projects.forServer(ServerConnection.key(server.conn)).touch(project.id)
        surface.openProject({ server: ServerConnection.key(server.conn), project: project.worktree })
      },
    })

  return (
    <Show when={location().missing}>
      {(missing) => (
        <div role="status" class="project-settings-folder-missing">
          <Icon name="warning" class="project-settings-folder-missing-icon" />
          <div class="project-settings-folder-missing-copy">
            <span class="project-settings-folder-missing-title">
              {language.t("project.settings.folderMissing.title")}
            </span>
            <bdi dir="ltr" class="project-settings-folder-missing-path">
              {missing().directory}
            </bdi>
            <span>{language.t("project.settings.folderMissing.description")}</span>
            <Button variant="ghost-muted" onClick={choose}>
              {language.t("session.location.choose")}
            </Button>
          </div>
        </div>
      )}
    </Show>
  )
}
