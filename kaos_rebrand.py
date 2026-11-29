#!/usr/bin/env python3
"""Controlled desktop application rebranding tool for KAOS Code."""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any


def load_config(config_path: Path) -> dict[str, Any]:
    if not config_path.exists():
        raise FileNotFoundError(f"Config file not found: {config_path}")
    with config_path.open("r", encoding="utf-8") as fh:
        data = json.load(fh)
    if not isinstance(data, dict) or "replacements" not in data:
        raise ValueError("Invalid rebrand-config.json structure.")
    return data


def normalize_rel_path(root: Path, path: Path) -> str:
    return "/" + path.relative_to(root).as_posix().lstrip("/")


def is_protected_path(root: Path, path: Path, protected_fragments: list[str]) -> bool:
    rel = normalize_rel_path(root, path).lower()
    for frag in protected_fragments:
        norm_frag = frag.lower()
        if norm_frag in rel or rel.endswith(norm_frag.rstrip("/")):
            return True
    return False


def is_excluded_file(path: Path, config: dict[str, Any]) -> bool:
    exclude_filenames = set(config.get("exclude_filenames", []))
    if path.name in exclude_filenames:
        return True

    max_bytes = int(config.get("max_file_bytes", 2_000_000))
    try:
        if path.stat().st_size > max_bytes:
            return True
    except OSError:
        return True

    include_exts = {e.lower() for e in config.get("include_extensions", [])}
    include_names = set(config.get("include_filenames", []))
    return (path.suffix.lower() not in include_exts) and (path.name not in include_names)


def iter_target_files(root: Path, config: dict[str, Any]) -> list[Path]:
    exclude_dirs = set(config.get("exclude_directories", []))
    protected_fragments = config.get("protected_path_fragments", [])
    files: list[Path] = []

    for current_root, dirnames, filenames in os.walk(root):
        current_path = Path(current_root)
        dirnames[:] = [
            d for d in dirnames
            if d not in exclude_dirs
            and not is_protected_path(root, current_path / d, protected_fragments)
        ]

        for fname in sorted(filenames):
            fpath = current_path / fname
            if is_protected_path(root, fpath, protected_fragments):
                continue
            if is_excluded_file(fpath, config):
                continue
            files.append(fpath)

    return sorted(files)


def match_case(source: str, replacement: str) -> str:
    if source.isupper():
        return replacement.upper()
    if source.istitle():
        return replacement.title()
    if source.islower():
        return replacement.lower()
    return replacement


def apply_replacement_rules(text: str, rules: list[dict[str, Any]]) -> tuple[str, dict[str, int]]:
    updated = text
    counts: dict[str, int] = {}

    for rule in rules:
        find_str = rule["find"]
        replace_str = rule["replace"]
        case_sensitive = bool(rule.get("case_sensitive", True))
        preserve_case = bool(rule.get("preserve_case", False))

        if not find_str:
            continue

        if case_sensitive:
            occurrences = updated.count(find_str)
            if occurrences > 0:
                updated = updated.replace(find_str, replace_str)
                counts[find_str] = counts.get(find_str, 0) + occurrences
        else:
            pattern = re.compile(re.escape(find_str), re.IGNORECASE)

            def _sub(match: re.Match[str]) -> str:
                matched = match.group(0)
                return match_case(matched, replace_str) if preserve_case else replace_str

            updated, occurrences = pattern.subn(_sub, updated)
            if occurrences > 0:
                counts[find_str] = counts.get(find_str, 0) + occurrences

    return updated, counts


def discover_assets(root: Path, config: dict[str, Any]) -> list[str]:
    exclude_dirs = set(config.get("exclude_directories", []))
    terms = [t.lower() for t in config.get("asset_search_terms", [])]
    asset_exts = {".png", ".ico", ".icns", ".svg", ".webp", ".jpg", ".jpeg", ".plist", ".entitlements", ".desktop"}
    found: list[str] = []

    for current_root, dirnames, filenames in os.walk(root):
        current_path = Path(current_root)
        dirnames[:] = [d for d in dirnames if d not in exclude_dirs]
        for fname in sorted(filenames):
            fpath = current_path / fname
            low = fname.lower()
            if fpath.suffix.lower() in asset_exts and any(t in low for t in terms):
                found.append(fpath.relative_to(root).as_posix())

    return found


def scan_package_and_config_hints(files: list[Path], root: Path, config: dict[str, Any]) -> dict[str, list[str]]:
    meta_keys = set(config.get("package_metadata_keys", []))
    path_patterns = config.get("config_path_patterns", [])
    metadata_hits: list[str] = []
    config_path_hits: list[str] = []

    for fpath in files:
        rel = fpath.relative_to(root).as_posix()
        try:
            content = fpath.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        if fpath.name == "package.json":
            try:
                pkg = json.loads(content)
                if isinstance(pkg, dict):
                    present = [k for k in meta_keys if k in pkg]
                    if present:
                        metadata_hits.append(f"{rel} ({', '.join(sorted(present))})")
            except json.JSONDecodeError:
                pass

        if any(pat in content for pat in path_patterns):
            config_path_hits.append(rel)

    return {
        "package_metadata": metadata_hits,
        "config_or_storage_paths": config_path_hits,
    }


def check_git_status(root: Path) -> str:
    if not (root / ".git").exists():
        return "Not a Git repository."
    try:
        proc = subprocess.run(
            ["git", "status", "--porcelain"],
            cwd=root,
            capture_output=True,
            text=True,
            check=False,
        )
        if proc.returncode != 0:
            return "Git status check returned a non-zero exit code."
        dirty_lines = [line for line in proc.stdout.splitlines() if line.strip()]
        if not dirty_lines:
            return "Clean working tree."
        return f"Working tree has {len(dirty_lines)} uncommitted change(s)."
    except OSError:
        return "Git executable not available."


def create_backup(root: Path, config: dict[str, Any], modified_files: list[Path]) -> Path:
    backup_root = root / config.get("backup_directory", ".kaos-rebrand-backups")
    stamp = dt.datetime.now().strftime("%Y%m%d_%H%M%S")
    session_dir = backup_root / stamp
    session_dir.mkdir(parents=True, exist_ok=True)

    manifest: list[str] = []
    for fpath in modified_files:
        rel = fpath.relative_to(root)
        dest = session_dir / "files" / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(fpath, dest)
        manifest.append(rel.as_posix())

    (session_dir / "manifest.json").write_text(
        json.dumps({"created_at": stamp, "files": manifest}, indent=2),
        encoding="utf-8",
    )
    return session_dir


def run_scan(root: Path, config: dict[str, Any]) -> int:
    rules = config["replacements"]
    files = iter_target_files(root, config)
    total_matches = 0
    matched_files = 0
    rule_totals: dict[str, int] = {}

    print(f"Git status: {check_git_status(root)}")
    print(f"Scanning {len(files)} eligible files under {root}...\n")

    for fpath in files:
        try:
            original = fpath.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        _, counts = apply_replacement_rules(original, rules)
        if counts:
            matched_files += 1
            file_total = sum(counts.values())
            total_matches += file_total
            for k, v in counts.items():
                rule_totals[k] = rule_totals.get(k, 0) + v
            summary = ", ".join(f"{k}: {v}" for k, v in counts.items())
            print(f"  [MATCH] {fpath.relative_to(root).as_posix()} -> {summary}")

    hints = scan_package_and_config_hints(files, root, config)
    assets = discover_assets(root, config)

    print("\n--- Scan Summary ---")
    print(f"Files with matches: {matched_files}")
    print(f"Total replacement hits: {total_matches}")
    if rule_totals:
        for k, v in rule_totals.items():
            print(f"  - {k}: {v}")

    print(f"\nPackage metadata candidates ({len(hints['package_metadata'])}):")
    for item in hints["package_metadata"][:15]:
        print(f"  - {item}")

    print(f"\nConfig/storage path references ({len(hints['config_or_storage_paths'])}):")
    for item in hints["config_or_storage_paths"][:15]:
        print(f"  - {item}")

    print(f"\nBranding/asset candidates ({len(assets)}):")
    for asset in assets[:20]:
        print(f"  - {asset}")

    print("\nNo files were changed.")
    print("Review the configuration, then run: python kaos_rebrand.py apply --yes")
    return 0


def run_apply(root: Path, config: dict[str, Any], confirmed: bool) -> int:
    if not confirmed:
        print("Refusing to modify files without --yes.")
        print("Run: python kaos_rebrand.py apply --yes")
        return 1

    rules = config["replacements"]
    files = iter_target_files(root, config)
    pending: list[tuple[Path, str, dict[str, int]]] = []

    for fpath in files:
        try:
            original = fpath.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        updated, counts = apply_replacement_rules(original, rules)
        if counts and updated != original:
            pending.append((fpath, updated, counts))

    if not pending:
        print("No matching changes to apply.")
        return 0

    backup_dir = create_backup(root, config, [p[0] for p in pending])
    print(f"Created backup snapshot at: {backup_dir.relative_to(root).as_posix()}")

    for fpath, updated, counts in pending:
        fpath.write_text(updated, encoding="utf-8")
        summary = ", ".join(f"{k}: {v}" for k, v in counts.items())
        print(f"  [UPDATED] {fpath.relative_to(root).as_posix()} -> {summary}")

    print(f"\nUpdated {len(pending)} file(s). Run `python kaos_rebrand.py verify` next.")
    return 0


def run_verify(root: Path, config: dict[str, Any]) -> int:
    files = iter_target_files(root, config)
    remaining_hits = 0
    upstream_terms = ["OpenCode Desktop", "OpenCode", "opencode", "OPENCODE"]

    for fpath in files:
        try:
            content = fpath.read_text(encoding="utf-8")
        except (UnicodeDecodeError, OSError):
            continue

        for term in upstream_terms:
            if term in content:
                count = content.count(term)
                remaining_hits += count
                print(f"  [REMAINING] {fpath.relative_to(root).as_posix()} contains '{term}' ({count})")

    print(f"\nVerification complete. Remaining upstream matches: {remaining_hits}")
    return 0


def run_rollback(root: Path, config: dict[str, Any]) -> int:
    backup_root = root / config.get("backup_directory", ".kaos-rebrand-backups")
    if not backup_root.exists():
        print("No backup directory found.")
        return 1

    snapshots = sorted([p for p in backup_root.iterdir() if p.is_dir() and (p / "manifest.json").exists()])
    if not snapshots:
        print("No valid backup snapshots found.")
        return 1

    latest = snapshots[-1]
    manifest = json.loads((latest / "manifest.json").read_text(encoding="utf-8"))
    restored = 0

    for rel_str in manifest.get("files", []):
        src = latest / "files" / rel_str
        dst = root / rel_str
        if src.exists():
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            restored += 1

    print(f"Restored {restored} file(s) from backup snapshot {latest.name}.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="KAOS Code desktop rebranding utility")
    parser.add_argument("command", choices=["scan", "apply", "verify", "rollback"])
    parser.add_argument("--yes", action="store_true", help="Confirm applying file changes")
    parser.add_argument("--config", default="rebrand-config.json", help="Path to config JSON")
    parser.add_argument("--root", default=".", help="Repository root directory")
    args = parser.parse_args()

    root = Path(args.root).resolve()
    config_path = (root / args.config) if not Path(args.config).is_absolute() else Path(args.config)
    config = load_config(config_path)

    if args.command == "scan":
        return run_scan(root, config)
    if args.command == "apply":
        return run_apply(root, config, confirmed=args.yes)
    if args.command == "verify":
        return run_verify(root, config)
    if args.command == "rollback":
        return run_rollback(root, config)
    return 1


if __name__ == "__main__":
    sys.exit(main())