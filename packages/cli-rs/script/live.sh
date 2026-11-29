#!/bin/sh
# Runs kaos-code-native against the elected kaos-code background service, as the root `dev:live` does for the
# TypeScript TUI: the dev storage channel, the service's URL, and its private password.
#
# Usage: script/live.sh [kaos-code-native arguments...]
set -eu

rs=$(cd "$(dirname "$0")/.." && pwd)
server=$(kaos-code service status)
KAOS_CODE_PASSWORD=$(kaos-code service get password)
KAOS_CODE_TUI_CHANNEL=dev
export KAOS_CODE_PASSWORD KAOS_CODE_TUI_CHANNEL
# Builds from the workspace so cargo reads .cargo/config.toml, then runs in the caller's directory.
(cd "$rs" && cargo build --quiet --bin kaos-code-native)
exec "$rs/target/debug/kaos-code-native" "$@" --server "$server"
