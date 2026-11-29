#!/usr/bin/env bash
set -euo pipefail

# kaos-code Korean IME Fix Installer
# https://github.com/anomalyco/kaos-code/issues/14371
#
# Patches kaos-code to prevent Korean (and other CJK) IME last character
# truncation when pressing Enter in Kitty and other terminals.
#
# Usage:
#   curl -fsSL https://raw.githubusercontent.com/claudianus/kaos-code/fix-zhipuai-coding-plan-thinking/patches/install-korean-ime-fix.sh | bash
#   # or from a cloned repo:
#   ./patches/install-korean-ime-fix.sh

RED='\033[0;31m'
GREEN='\033[0;32m'
ORANGE='\033[38;5;214m'
MUTED='\033[0;2m'
NC='\033[0m'

KAOS_CODE_DIR="${KAOS_CODE_DIR:-$HOME/.kaos-code}"
KAOS_CODE_SRC="${KAOS_CODE_SRC:-$HOME/.kaos-code-src}"
FORK_REPO="${FORK_REPO:-https://github.com/claudianus/kaos-code.git}"
FORK_BRANCH="${FORK_BRANCH:-fix-zhipuai-coding-plan-thinking}"

info()  { echo -e "${MUTED}$*${NC}"; }
warn()  { echo -e "${ORANGE}$*${NC}"; }
err()   { echo -e "${RED}$*${NC}" >&2; }
ok()    { echo -e "${GREEN}$*${NC}"; }

need() {
  if ! command -v "$1" >/dev/null 2>&1; then
    err "Error: $1 is required but not installed."
    exit 1
  fi
}

need git
need bun

# ── 1. Clone or update fork ────────────────────────────────────────────
if [ -d "$KAOS_CODE_SRC/.git" ]; then
  info "Updating existing source at $KAOS_CODE_SRC ..."
  git -C "$KAOS_CODE_SRC" fetch origin "$FORK_BRANCH"
  git -C "$KAOS_CODE_SRC" checkout "$FORK_BRANCH"
  git -C "$KAOS_CODE_SRC" reset --hard "origin/$FORK_BRANCH"
else
  info "Cloning fork (shallow) to $KAOS_CODE_SRC ..."
  git clone --depth 1 --branch "$FORK_BRANCH" "$FORK_REPO" "$KAOS_CODE_SRC"
fi

# ── 2. Verify the IME fix is present in source ────────────────────────
PROMPT_FILE="$KAOS_CODE_SRC/packages/kaos-code/src/cli/cmd/tui/component/prompt/index.tsx"
if [ ! -f "$PROMPT_FILE" ]; then
  err "Prompt file not found: $PROMPT_FILE"
  exit 1
fi

if grep -q "setTimeout(() => setTimeout" "$PROMPT_FILE"; then
  ok "IME fix already present in source."
else
  warn "IME fix not found. Applying patch ..."
  # Apply the fix: replace onSubmit={submit} with double-deferred version
  sed -i 's|onSubmit={submit}|onSubmit={() => {\n                // IME: double-defer so the last composed character (e.g. Korean\n                // hangul) is flushed to plainText before we read it for submission.\n                setTimeout(() => setTimeout(() => submit(), 0), 0)\n              }}|' "$PROMPT_FILE"
  if grep -q "setTimeout(() => setTimeout" "$PROMPT_FILE"; then
    ok "Patch applied."
  else
    err "Failed to apply patch. The source may have changed."
    exit 1
  fi
fi

# ── 3. Install dependencies ────────────────────────────────────────────
info "Installing dependencies (this may take a minute) ..."
cd "$KAOS_CODE_SRC"
bun install --frozen-lockfile 2>/dev/null || bun install

# ── 4. Build (current platform only) ──────────────────────────────────
info "Building kaos-code for current platform ..."
cd "$KAOS_CODE_SRC/packages/kaos-code"
bun run build --single

# ── 5. Install binary ──────────────────────────────────────────────────
mkdir -p "$KAOS_CODE_DIR/bin"

PLATFORM=$(uname -s | tr '[:upper:]' '[:lower:]')
ARCH=$(uname -m)
[ "$ARCH" = "aarch64" ] && ARCH="arm64"
[ "$ARCH" = "x86_64" ] && ARCH="x64"
[ "$PLATFORM" = "darwin" ] && true
[ "$PLATFORM" = "linux" ] && true

BUILT_BINARY="$KAOS_CODE_SRC/packages/kaos-code/dist/kaos-code-${PLATFORM}-${ARCH}/bin/kaos-code"

if [ ! -f "$BUILT_BINARY" ]; then
  BUILT_BINARY=$(find "$KAOS_CODE_SRC/packages/kaos-code/dist" -name "kaos-code" -type f -executable 2>/dev/null | head -1)
fi

if [ -f "$BUILT_BINARY" ]; then
  if [ -f "$KAOS_CODE_DIR/bin/kaos-code" ]; then
    cp "$KAOS_CODE_DIR/bin/kaos-code" "$KAOS_CODE_DIR/bin/kaos-code.bak.$(date +%Y%m%d%H%M%S)"
  fi
  cp "$BUILT_BINARY" "$KAOS_CODE_DIR/bin/kaos-code"
  chmod +x "$KAOS_CODE_DIR/bin/kaos-code"
  ok "Installed to $KAOS_CODE_DIR/bin/kaos-code"
else
  err "Build failed - binary not found in dist/"
  info "Try running manually:"
  echo "  cd $KAOS_CODE_SRC/packages/kaos-code && bun run build --single"
  exit 1
fi

echo ""
ok "Done! Korean IME fix is now active."
echo ""
info "To uninstall and revert to the official release:"
echo "  curl -fsSL https://kaos-code.ai/install | bash"
echo ""
info "To update (re-pull and rebuild):"
echo "  $0"
