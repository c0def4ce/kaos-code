#!/usr/bin/env python3
"""Single-pass audit & verification for remaining 'opencode' references."""

from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

SKIP_DIRS = {
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    ".bun",
    ".next",
    ".turbo",
    "dist",
    "build",
    "out",
    "coverage",
    ".output",
    ".cache",
    "vendor",
    "third_party",
    "third-party",
    ".kaos-rebrand-backups",
}

SKIP_FILES = {
    "kaos_rebrand.py",
    "audit_rebrand.py",
    "check_rebrand.py",
    "rebrand-config.json",
    "bun.lock",
    "bun.lockb",
    "package-lock.json",
    "pnpm-lock.yaml",
    "yarn.lock",
    "Cargo.lock",
    "poetry.lock",
    "uv.lock",
}

MAX_BYTES = 2_000_000

UPSTREAM_RE = re.compile(r"opencode", re.IGNORECASE)
URL_RE = re.compile(r"https?://[^\s\"'<>`)]+", re.IGNORECASE)
BUNDLE_ID_RE = re.compile(r"\b(?:com|org|io|app|dev)\.[a-z0-9_-]+(?:\.[a-z0-9_-]+)+", re.IGNORECASE)
STORAGE_RE = re.compile(r"(?:\.kaos-code|kaos-code(?:-desktop)?(?:/|\\|data|config|cache|state))", re.IGNORECASE)
BUILD_FILE_RE = re.compile(r"(package\.json|tauri\.conf|electron-builder|forge\.config|\.plist|\.entitlements|\.desktop)$", re.IGNORECASE)


def iter_files(root: Path) -> list[Path]:
    found: list[Path] = []
    for current_root, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in sorted(filenames):
            if fname in SKIP_FILES:
                continue
            fpath = Path(current_root) / fname
            try:
                if fpath.stat().st_size <= MAX_BYTES:
                    found.append(fpath)
            except OSError:
                continue
    return found


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    files = iter_files(root)

    build_hits: list[str] = []
    path_or_id_hits: list[str] = []
    url_hits: list[str] = []
    other_file_counts: dict[str, int] = {}
    total_hits = 0

    for fpath in files:
        try:
            text = fpath.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        rel = fpath.relative_to(root).as_posix()
        for idx, line in enumerate(text.splitlines(), start=1):
            matches = UPSTREAM_RE.findall(line)
            if not matches:
                continue
            count = len(matches)
            total_hits += count

            if BUILD_FILE_RE.search(rel):
                build_hits.append(f"  {rel}:{idx}: {line.strip()}")
            elif STORAGE_RE.search(line) or BUNDLE_ID_RE.search(line):
                path_or_id_hits.append(f"  {rel}:{idx}: {line.strip()}")
            elif URL_RE.search(line):
                for m in URL_RE.finditer(line):
                    if UPSTREAM_RE.search(m.group(0)):
                        url_hits.append(f"  {rel}:{idx}: {m.group(0)}")
            else:
                other_file_counts[rel] = other_file_counts.get(rel, 0) + count

    print(f"Scanned {len(files)} files. Total leftover 'opencode' matches: {total_hits}\n")

    print(f"=== Package & Build Configs ({len(build_hits)}) ===")
    for item in build_hits[:25]:
        print(item)
    if len(build_hits) > 25:
        print(f"  ... ({len(build_hits) - 25} more)")

    print(f"\n=== Storage Paths & Bundle/App IDs ({len(path_or_id_hits)}) ===")
    for item in path_or_id_hits[:25]:
        print(item)
    if len(path_or_id_hits) > 25:
        print(f"  ... ({len(path_or_id_hits) - 25} more)")

    print(f"\n=== Upstream URLs ({len(url_hits)}) ===")
    for item in url_hits[:25]:
        print(item)
    if len(url_hits) > 25:
        print(f"  ... ({len(url_hits) - 25} more)")

    print(f"\n=== Other Files With 'opencode' ({len(other_file_counts)} files) ===")
    for rel, cnt in sorted(other_file_counts.items(), key=lambda x: -x[1])[:25]:
        print(f"  {rel}: {cnt}")
    if len(other_file_counts) > 25:
        print(f"  ... ({len(other_file_counts) - 25} more files)")

    return 0


if __name__ == "__main__":
    sys.exit(main())