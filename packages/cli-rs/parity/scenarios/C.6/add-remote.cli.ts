import { defineCli } from "../../cli/run"
import { commented } from "./fixture"

// `mcp add --url` with headers edits the existing commented `.kaos-code/kaos-code.jsonc` and keeps its comments.
export default defineCli({
  args: [
    "mcp",
    "add",
    "docs",
    "--url",
    "https://mcp.example.test/mcp",
    "--header",
    "Authorization=Bearer x",
    "--header",
    "X-Team=core",
  ],
  files: { ".kaos-code/kaos-code.jsonc": commented },
  collect: ["work/.kaos-code/kaos-code.jsonc", "work/kaos-code.json"],
})
