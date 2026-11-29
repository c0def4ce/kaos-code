// `debug paths db` with a relative `KAOS_CODE_DB`, which resolves against the data directory.
import { defineCli } from "../../cli/run"

export default defineCli({
  args: ["debug", "paths", "db"],
  env: { KAOS_CODE_DB: "../custom/./my.db" },
})
