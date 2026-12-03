#!/usr/bin/env python3
"""Generate the current upstream import audit from the checked-out vendor tree."""
from pathlib import Path\nimport hashlib

ROOT = Path(__file__).resolve().parents[1]
LEDGER = ROOT / "IMPORT_AUDIT" / "UPSTREAM_COMMITS.tsv"
CHECKSUMS = ROOT / "IMPORT_AUDIT" / "checksums"
AUDIT = ROOT / "UPSTREAM_IMPORT_AUDIT.md"
EXPECTED = {
    "NEMESIS": "xwtk/hmg_nemesis",
    "HMG-API": "Open-HMG/HMG-API",
    "hmgapi-wireless-cp-aa": "Open-HMG/hmgapi-wireless-cp-aa",
    "hmgapi-adb": "Open-HMG/hmgapi-adb",
    "hmgapi-adbd": "Open-HMG/hmgapi-adbd",
    "hmgapi-nemesis-shortcut": "Open-HMG/hmgapi-nemesis-shortcut",
}
pins = {}
for line in LEDGER.read_text(encoding="utf-8").splitlines():
    if not line.strip():
        continue
    parts = line.split("\t")
    if len(parts) != 3:
        raise SystemExit(f"Invalid ledger row: {line!r}")
    name, upstream, commit = parts
    if name in pins or EXPECTED.get(name) != upstream or len(commit) != 40:
        raise SystemExit(f"Unexpected or duplicate upstream pin: {line!r}")
    pins[name] = (upstream, commit)
if set(pins) != set(EXPECTED):
    raise SystemExit(f"Expected six pins; found {sorted(pins)}")

rows = []
total_files = total_bytes = 0
for name in EXPECTED:
    root = ROOT / "vendor" / name
    if not root.is_dir():
        raise SystemExit(f"Missing vendor directory: {root}")
    files, symlinks = [], []
    for path in root.rglob("*"):
        if path.is_symlink():
            symlinks.append(path.relative_to(root).as_posix())
        elif path.is_file():
            files.append(path)
    if symlinks:
        raise SystemExit(f"Unexpected symlinks in {name}: {symlinks[:5]}")
    count = len(files)
    size = sum(p.stat().st_size for p in files)
    manifest = CHECKSUMS / f"{name}.sha256"
    if not manifest.is_file():
        raise SystemExit(f"Missing checksum manifest: {manifest}")
    manifest_rows = [line for line in manifest.read_text(encoding="utf-8").splitlines() if line.strip()]
    expected_hashes = {}
    for row in manifest_rows:
        digest, rel = row.split(maxsplit=1)
        rel = rel.lstrip("*")
        if rel.startswith("./"):
            rel = rel[2:]
        expected_hashes[rel] = digest
    actual_files = {p.relative_to(root).as_posix(): p for p in files}
    if set(expected_hashes) != set(actual_files):
        raise SystemExit(f"{name}: checksum paths do not match vendor file paths")
    for rel, path in actual_files.items():
        h = hashlib.sha256()
        with path.open("rb") as stream:
            for chunk in iter(lambda: stream.read(1024 * 1024), b""):
                h.update(chunk)
        if h.hexdigest() != expected_hashes[rel]:
            raise SystemExit(f"{name}: SHA-256 mismatch: {rel}")
    if not (root / "LICENSE").is_file():
        raise SystemExit(f"Missing upstream LICENSE: {name}")
    upstream, commit = pins[name]
    rows.append((name, upstream, commit, count, size))
    total_files += count
    total_bytes += size

lines = [
    "# Upstream Import Audit — Current State",
    "",
    "Current-state snapshot generated from the checked-out vendor tree and import ledger. Historical investigations, superseded counts, failed methods and corrections are preserved in UPSTREAM_IMPORT_HISTORY.md.",
    "",
    "## Current pinned snapshots",
    "",
    "| Project | Upstream | Exact commit | Files | Bytes | Checksum rows | License file |",
    "|---|---|---|---:|---:|---:|---|",
]
for name, upstream, commit, count, size in rows:
    lines.append(f"| {name} | https://github.com/{upstream} | {commit} | {count:,} | {size:,} | {count:,} | Present |")
lines += [
    f"| TOTAL | | | {total_files:,} | {total_bytes:,} | {total_files:,} | |",
    "",
    f"- Decimal size: {total_bytes / 1_000_000:.3f} MB.",
    f"- Binary size: {total_bytes / (1024 * 1024):.3f} MiB.",
    "- Checksum-manifest row counts match current vendor file counts. The import workflow verifies SHA-256 content before committing.",
    "- No symlinks are present in the current imported vendor snapshots.",
    "",
    "## Verification boundary",
    "",
    "- Import verification is a repository-content integrity check against pinned upstream commits.",
    "- The Ioniq 6 offline integration suite uses a synthetic fake head unit. It is not a physical-car test.",
    "- The suite's private-stock check is skipped unless the owner's exact stock image is supplied locally; never substitute a synthetic image for the vehicle's private stock.",
    "- Korean CEEV.KOR 260902 on-car compatibility, exact app_process identity, Wireless projection, Bluetooth/audio behavior and physical vehicle control remain NOT VERIFIED.",
    "- No head-unit installation, flashing, root operation or vehicle-side file modification is performed by this repository import workflow.",
    "",
    "## Automated sequence",
    "",
    "The import workflow commits the six pinned snapshots, then a dependent read-only job checks out the resulting main tree and runs the offline integration suite. This sequencing avoids relying on a push event generated by GITHUB_TOKEN.",
    "",
    "Workflow logs are the execution evidence; this file records the current repository snapshot, not a claim of physical vehicle success.",
    "",
]
AUDIT.write_text("\n".join(lines), encoding="utf-8")
print(f"Generated current audit: {total_files} files, {total_bytes} bytes")
