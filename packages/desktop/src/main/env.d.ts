interface ImportMetaEnv {
  readonly KAOS_CODE_CHANNEL: string
  readonly KAOS_CODE_VERSION?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
