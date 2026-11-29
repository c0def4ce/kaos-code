import { Option, Schema } from "effect"

declare const KAOS_CODE_VERSION: string
declare const KAOS_CODE_CHANNEL: string
declare const KAOS_CODE_ARTIFACT: string
declare const KAOS_CODE_RELEASE_HIGHLIGHTS: string

const version = typeof KAOS_CODE_VERSION === "string" ? KAOS_CODE_VERSION : "local"
const channel = typeof KAOS_CODE_CHANNEL === "string" ? KAOS_CODE_CHANNEL : "local"
const artifact = typeof KAOS_CODE_ARTIFACT === "string" ? KAOS_CODE_ARTIFACT : "cli"
// Stable release builds embed the release notes' Highlights; every other build has none.
const highlights =
  typeof KAOS_CODE_RELEASE_HIGHLIGHTS === "string"
    ? Option.getOrElse(
        Schema.decodeUnknownOption(
          Schema.fromJsonString(Schema.Array(Schema.Struct({ title: Schema.String, body: Schema.String }))),
        )(KAOS_CODE_RELEASE_HIGHLIGHTS),
        () => [],
      )
    : []

export {
  version as KAOS_CODE_VERSION,
  channel as KAOS_CODE_CHANNEL,
  artifact as KAOS_CODE_ARTIFACT,
  highlights as KAOS_CODE_HIGHLIGHTS,
}
export const KAOS_CODE_LOCAL = channel === "local"
