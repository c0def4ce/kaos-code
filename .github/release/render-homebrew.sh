#!/usr/bin/env bash
# render-homebrew.sh <sign-macos dir> <build-archives dir> <tap dir>: writes Formula kaos-code-v2.rb with the
# hashes of the signed macOS and the Linux archives.
. "$(dirname "$0")/lib.sh"

macos=$1 archives=$2 tap=$3
sum() { sha256 "$1" | cut -c1-64; }
base="https://kaos-code.ai/files/bin/$KAOS_CODE_VERSION"
cat > "$tap/kaos-code-v2.rb" <<FORMULA
# typed: false
# frozen_string_literal: true

class KaosCodeV2 < Formula
  desc "KAOS Code V2 - the AI coding agent for the terminal"
  homepage "https://github.com/anomalyco/kaos-code"
  version "$KAOS_CODE_VERSION"
  license "MIT"

  depends_on "ripgrep"
  conflicts_with "kaos-code", because: "both install an kaos-code binary"

  on_macos do
    if Hardware::CPU.arm?
      url "$base/kaos-code-darwin-arm64.zip"
      sha256 "$(sum "$macos/kaos-code-darwin-arm64.zip")"
    else
      url "$base/kaos-code-darwin-x64-baseline.zip"
      sha256 "$(sum "$macos/kaos-code-darwin-x64-baseline.zip")"
    end
  end

  on_linux do
    if Hardware::CPU.arm?
      url "$base/kaos-code-linux-arm64.tar.gz"
      sha256 "$(sum "$archives/kaos-code-linux-arm64.tar.gz")"
    else
      url "$base/kaos-code-linux-x64-baseline.tar.gz"
      sha256 "$(sum "$archives/kaos-code-linux-x64-baseline.tar.gz")"
    end
  end

  def install
    bin.install "kaos-code"
  end
end
FORMULA
cat "$tap/kaos-code-v2.rb"
