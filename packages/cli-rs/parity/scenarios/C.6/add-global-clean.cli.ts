import { defineCli } from "../../cli/run"

// `mcp add --global` in a home without `~/.config/kaos-code`: the directory is created, as TS's
// `Global.Service` does, and the server goes into a new `kaos-code.json`.
export default defineCli({
  args: ["mcp", "add", "remote", "--global", "--url", "https://mcp.example.test/mcp"],
  collect: ["home/.config/kaos-code/kaos-code.json", "work/kaos-code.json"],
})
