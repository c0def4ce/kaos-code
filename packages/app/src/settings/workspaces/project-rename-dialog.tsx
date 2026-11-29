import { Button } from "@kaos-code/ui/button"
import { useDialog } from "@kaos-code/ui/context/dialog"
import { Dialog, DialogBody, DialogFooter, DialogHeader, DialogTitle } from "@kaos-code/ui/dialog"
import { displayName } from "@kaos-code/ui/project-avatar"
import { TextInput } from "@kaos-code/ui/text-input"
import { useLanguage } from "@/runtime/i18n/language"
import type { ServerCtx } from "@/runtime/server/runtime"
import { errorMessage } from "@/shell/layout/helpers"
import type { LocalProject } from "@/shell/state/layout"
import { showToast } from "@/shell/notifications/toast"
import { createInlineRename } from "@/settings/rename"
import { saveProjectName } from "./project-model"

export function ProjectRenameDialog(props: { project: Omit<LocalProject, "expanded">; ctx: ServerCtx }) {
  const language = useLanguage()
  const dialog = useDialog()

  let input: HTMLInputElement | undefined

  // The blur policy is unused here: there is no blur handler, so the dialog's buttons stay in control of saving.
  const rename = createInlineRename({
    open: displayName(props.project),
    blurPolicy: "cancel",
    current: () => displayName(props.project),
    input: () => input,
    onSave: (name) =>
      saveProjectName(props.ctx, props.project, name)
        .then(() => true)
        .catch((cause: unknown) => {
          showToast({
            variant: "error",
            title: language.t("common.requestFailed"),
            description: errorMessage(cause, language.t("common.requestFailed")),
          })

          return false
        }),
    onClose: () => dialog.close(),
    onTimeout: () =>
      showToast({
        title: language.t("common.requestFailed"),
        description: language.t("home.sessions.load.timeout"),
      }),
  })

  return (
    <Dialog>
      <DialogHeader>
        <DialogTitle>{language.t("dialog.project.rename.title")}</DialogTitle>
      </DialogHeader>
      <DialogBody>
        <TextInput
          ref={input}
          type="text"
          appearance="base"
          value={rename.draft()}
          placeholder={language.t("project.settings.name.title")}
          aria-label={language.t("project.settings.name.title")}
          readOnly={rename.saving()}
          aria-busy={rename.saving() || undefined}
          autofocus
          onInput={(event) => rename.input(event.currentTarget.value)}
          onKeyDown={rename.keyDown}
        />
      </DialogBody>
      <DialogFooter>
        <Button variant="neutral" onClick={() => dialog.close()}>
          {language.t("common.cancel")}
        </Button>
        <Button variant="contrast" disabled={rename.saving() || !rename.draft().trim()} onClick={rename.submit}>
          {language.t("common.save")}
        </Button>
      </DialogFooter>
    </Dialog>
  )
}
