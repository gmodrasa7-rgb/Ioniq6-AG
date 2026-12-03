# Upstream Import Audit — Current State

Current-state snapshot: 2026-12-03. This file is the single source of truth for the current imported tree. Historical investigations, superseded counts, failed methods and corrections are preserved in [UPSTREAM_IMPORT_HISTORY.md](UPSTREAM_IMPORT_HISTORY.md).

Counts below were independently derived from the non-truncated recursive Git tree for the current main commit and cross-checked against the six SHA-256 manifest row counts. Exact pins come from IMPORT_AUDIT/UPSTREAM_COMMITS.tsv.

## Current pinned snapshots

| Project | Upstream | Exact commit | Files | Bytes | SHA-256 manifest rows |
|---|---|---|---:|---:|---:|
| NEMESIS | xwtk/hmg_nemesis | 96fb4fd8d65a7fa3fd25c4a3ce8b670da5450456 | 444 | 62,558,305 | 444 |
| HMG-API | Open-HMG/HMG-API | 03e6f251f9abb61b140ee46b4a29876ebd1de541 | 397 | 4,397,073 | 397 |
| Wireless CP/AA | Open-HMG/hmgapi-wireless-cp-aa | 41aff814374730c46cec52ab49c953d0f6368eb9 | 154 | 630,650 | 154 |
| HMG-API ADB | Open-HMG/hmgapi-adb | d10daa67b65400ce26283b8b49a65d836581452c | 12 | 54,745 | 12 |
| HMG-API ADBD | Open-HMG/hmgapi-adbd | 731b13c89abed225efb695b491ee37a52db617c2 | 109 | 564,016 | 109 |
| NEMESIS Shortcut | Open-HMG/hmgapi-nemesis-shortcut | cfd1a1e2afbe6357feea69b5da9105dad8859be4 | 9 | 49,469 | 9 |
| **Total** | | | **1,125** | **68,254,258** | **1,125** |

- Decimal size: **68.254 MB**.
- Binary size: **65.072 MiB**.
- The six checksum manifest row counts match the actual per-project vendor file counts.
- All six imported projects retain their own LICENSE file.
- The current recursive Git tree contained 1,600 total entries and was not truncated.

## CI and compatibility boundary

- The offline Ioniq 6 integration suite runs against a synthetic fake head unit. Its passing assertions establish only the behaviors exercised by that synthetic environment.
- The private-stock hash check is skipped when the owner's exact stock image is unavailable.
- A green result is not evidence of physical-car operation, exact Korean CEEV.KOR 260902 app_process identity, wireless projection, Bluetooth/audio behavior or vehicle-control capability.
- Korean CEEV.KOR 260902 on-car compatibility remains **NOT VERIFIED**.
- No head-unit installation, flashing, root operation or vehicle-side file modification has been performed.

## Automation correction

Two workflow defects were identified and corrected:

1. Release SHA rendering previously placed unescaped backticks inside a double-quoted Bash string. Bash treated the SHA as a command substitution. The monitor now uses a single-quoted printf format with positional arguments, and a regression test checks the exact output.
2. The import workflow pushes with GITHUB_TOKEN. GitHub does not start a new push-triggered workflow for such commits. The offline test workflow previously also listened to IMPORT_REQUEST.md, so it could start concurrently with the import and test the pre-import tree. The import workflow now has a dependent, read-only verification job that checks out the committed main tree after the import job completes. The standalone test workflow no longer triggers on IMPORT_REQUEST.md.

The import job also regenerates this current-state audit from the actual checked-out tree and verifies the file paths and SHA-256 contents against the pinned manifests. Historical records remain in UPSTREAM_IMPORT_HISTORY.md.

## Current completion status

| Gate | Status |
|---|---|
| Six pinned upstream snapshots present | VERIFIED |
| Manifest row counts match actual vendor file counts | VERIFIED |
| Per-file SHA-256 verification in the current generator | IMPLEMENTED; CI RUN PENDING |
| Release drift literal-SHA regression test | IMPLEMENTED; CI RUN PENDING |
| Post-import sequential synthetic integration job | IMPLEMENTED; CI RUN PENDING |
| Exact Korean vehicle private-stock hash | NOT PROVIDED |
| Maintainer-verified Korean map and hook set | NOT VERIFIED |
| Physical vehicle test | NOT RUN |
| Vehicle-side installation or modification | NOT RUN |

No statement in this report should be interpreted as permission to bypass the upstream installer's stock-binary checks or compatibility gates.
