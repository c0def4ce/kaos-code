import path from "node:path"
import { KAOS_CODE_CHANNEL } from "./version"

export function databasePath(data: string) {
  const filename =
    process.env.KAOS_CODE_DB ??
    (["latest", "dev", "beta", "next", "prod"].includes(KAOS_CODE_CHANNEL) ||
    process.env.KAOS_CODE_DISABLE_CHANNEL_DB === "1" ||
    process.env.KAOS_CODE_DISABLE_CHANNEL_DB === "true"
      ? "kaos-code.db"
      : `kaos-code-${KAOS_CODE_CHANNEL.replace(/[^a-zA-Z0-9._-]/g, "-")}.db`)
  return filename === ":memory:" ? filename : path.resolve(data, filename)
}
