#!/usr/bin/env python3
"""Audit package.json, Electron/Tauri build configs, IDs, URLs, and paths."""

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

UPSTREAM_RE = re.compile(r"opencode", re.IGNORECASE)
URL_RE = re.compile(r"https?://[^\s\"'<>`)]+", re.IGNORECASE)
BUNDLE_ID_RE = re.compile(r"\b(?:com|org|io|app|dev)\.[a-z0-9_-]+(?:\.[a-z0-9_-]+)+", re.IGNORECASE)
STORAGE_RE = re.compile(r"(?:\.kaos-code|kaos-code(?:-desktop)?(?:/|\\|data|config|cache|state))", re.IGNORECASE)


def iter_files(root: Path, max_bytes: int = 2_000_000) -> list[Path]:
    results: list[Path] = []
    for current_root, dirnames, filenames in os.walk(root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in sorted(filenames):
            fpath = Path(current_root) / fname
            try:
                if fpath.stat().st_size <= max_bytes:
                    results.append(fpath)
            except OSError:
                continue
    return results


def read_text_safe(path: Path) -> str | None:
    try:
        return path.read_text(encoding="utf-8")
    except (UnicodeDecodeError, OSError):
        return None


def audit_packages(root: Path, files: list[Path]) -> None:
    print("=== 1. PACKAGE.JSON & WORKSPACE AUDIT ===")
    pkg_files = [f for f in files if f.name == "package.json"]
    declared_names: set[str] = set()
    parsed_pkgs: list[tuple[str, dict]] = []

    for f in pkg_files:
        raw = read_text_safe(f)
        if not raw:
            continue
        try:
            data = json.loads(raw)
        except json.JSONDecodeError as exc:
            print(f"  [WARN] Invalid JSON in {f.relative_to(root)}: {exc}")
            continue
        if isinstance(data, dict):
            rel = f.relative_to(root).as_posix()
            parsed_pkgs.append((rel, data))
            if isinstance(data.get("name"), str):
                declared_names.add(data["name"])

    for rel, data in parsed_pkgs:
        pkg_name = data.get("name", "<none>")
        prod_name = data.get("productName", "<none>")
        if UPSTREAM_RE.search(str(pkg_name)) or UPSTREAM_RE.search(str(prod_name)):
            print(f"  [PKG] {rel}: name={pkg_name!r}, productName={prod_name!r}")

        for section in ("dependencies", "devDependencies", "peerDependencies", "optionalDependencies"):
            deps = data.get(section)
            if isinstance(deps, dict):
                for dep_name in deps:
                    if UPSTREAM_RE.search(dep_name):
                        in_ws = dep_name in declared_names
                        print(f"  [DEP] {rel} ({section}): {dep_name!r} (in_workspace={in_ws})")


def audit_build_configs(root: Path, files: list[Path]) -> None:
    print("\n=== 2. ELECTRON / TAURI / APP ID CONFIG AUDIT ===")
    config_names = {
        "tauri.conf.json",
        "tauri.conf.json5",
        "tauri.toml",
        "electron-builder.yml",
        "electron-builder.yaml",
        "electron-builder.json",
        "electron-builder.json5",
        "forge.config.js",
        "forge.config.ts",
    }
    key_re = re.compile(
        r"\b(appId|identifier|productName|mainBinaryName|title|protocol|schemes|bundleId)\b",
        re.IGNORECASE,
    )

    for f in files:
        rel = f.relative_to(root).as_posix()
        is_cfg = f.name in config_names or "tauri" in rel.lower() or "builder" in rel.lower()
        if not is_cfg:
            continue
        text = read_text_safe(f)
        if not text:
            continue
        for idx, line in enumerate(text.splitlines(), start=1):
            if key_re.search(line) or UPSTREAM_RE.search(line):
                print(f"  [CFG] {rel}:{idx}: {line.strip()}")


def audit_ids_urls_and_paths(root: Path, files: list[Path]) -> None:
    print("\n=== 3. REMAINING IDs, URLs & STORAGE PATHS ===")
    id_hits: list[str] = []
    url_hits: list[str] = []
    path_hits: list[str] = []

    for f in files:
        rel = f.relative_to(root).as_posix()
        text = read_text_safe(f)
        if not text:
            continue

        for idx, line in enumerate(text.splitlines(), start=1):
            if not UPSTREAM_RE.search(line):
                continue

            if BUNDLE_ID_RE.search(line):
                id_hits.append(f"  [ID]   {rel}:{idx}: {line.strip()}")

            for m in URL_RE.finditer(line):
                if UPSTREAM_RE.search(m.group(0)):
                    url_hits.append(f"  [URL]  {rel}:{idx}: {m.group(0)}")

            if STORAGE_RE.search(line):
                path_hits.append(f"  [PATH] {rel}:{idx}: {line.strip()}")

    for label, bucket in [("Bundle/App IDs", id_hits), ("Upstream URLs", url_hits), ("Storage/Config Paths", path_hits)]:
        print(f"  -- {label} ({len(bucket)}) --")
        for item in bucket[:30]:
            print(item)
        if len(bucket) > 30:
            print(f"  ... ({len(bucket) - 30} more)")


def main() -> int:
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    files = iter_files(root)
    print(f"Auditing {len(files)} files in {root}...\n")
    audit_packages(root, files)
    audit_build_configs(root, files)
    audit_ids_urls_and_paths(root, files)
    return 0


if __name__ == "__main__":
    sys.exit(main())