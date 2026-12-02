# Upstream Source Inventory and Import Audit

Audit date: 2026-12-03
Target: https://github.com/gmodrasa7-rgb/Ioniq6-AG
Imported commit: bd126e750fa92ac220f6a5c52eb608984971d834
Workflow run: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/46993116646

## Import result: COMPLETE for the pinned source snapshots

Six upstream repositories were imported as independent snapshots under `vendor/`.
No source projects were merged together and no upstream repository was modified.

| Project | Upstream | Pinned commit | Files | Bytes | License |
|---|---|---|---:|---:|---|
| NEMESIS | https://github.com/xwtk/hmg_nemesis | d154988cb430e53ad7f713bb0de0f5ab56348a24 | 565 | 73,774,678 | AGPL-3.0 |
| HMG-API | https://github.com/Open-HMG/HMG-API | 430c18cce8484a8bc0c3e6cf201fe85139dbfa90 | 407 | 4,397,686 | AGPL-3.0 |
| Wireless CarPlay/Android Auto | https://github.com/Open-HMG/hmgapi-wireless-cp-aa | bc849a222b5a585bcd47968e1442f6a68b49c29f | 156 | 662,892 | AGPL-3.0 |
| ADB | https://github.com/Open-HMG/hmgapi-adb | f09f277579ba4bbd11c5a0a0d4da04ec42c86bbf | 12 | 54,789 | AGPL-3.0 |
| ADBD | https://github.com/Open-HMG/hmgapi-adbd | 731b13c89abed225efb695b491ee37a52db617c2 | 109 | 564,016 | AGPL-3.0 |
| NEMESIS Shortcut | https://github.com/Open-HMG/hmgapi-nemesis-shortcut | cfd1a1e2afbe6357feea69b5da9105dad8859be4 | 9 | 49,469 | AGPL-3.0 |
| **Total** | | | **1,258** | **79,503,530** | |

Each upstream's LICENSE file was copied into its own vendor directory. The six LICENSE files have the same upstream blob SHA, confirming identical license text. Copyright headers and source paths were retained by copying the exact pinned Git working tree.

## Verification evidence

- GitHub Actions workflow run #1 completed with conclusion `success`.
- The import job checked out all six exact commit IDs.
- 1,258 SHA-256 checksum entries were checked; all returned OK; no FAILED result.
- Symlink inventories were compared source-to-destination for all six projects; all matched (no symlinks were present).
- Original Git tree listings were retained under `IMPORT_AUDIT/git-trees/`.
- The resulting target Git tree was fetched independently: 1,288 blobs, 1,788 total tree entries, not truncated.
- Imported vendor directories independently re-enumerated: counts and byte sizes exactly match all six source tree inventories.
- Final target commit: `bd126e750fa92ac220f6a5c52eb608984971d834`.

Audit artifacts:
- `IMPORT_AUDIT/UPSTREAM_COMMITS.tsv`
- `IMPORT_AUDIT/checksums/*.sha256`
- `IMPORT_AUDIT/git-trees/*.txt`
- `IMPORT_AUDIT/symlinks/*.txt`

## Release and compatibility boundary

The source snapshots are pinned to each upstream's `main` branch commit observed during the import. A branch snapshot is not identical to a published release.

Release state observed during this audit:
- NEMESIS latest published release: v1.17.2 (2026-11-28). The imported `main` README already contains a 1.17.3 changelog section; do not treat that as a published 1.17.3 release.
- HMG-API latest published release: v1.1.0 (2026-11-28).
- Wireless CarPlay + Android Auto latest published release: v2.2.0 (2026-11-28).

HMG-API v1.1.0 and Wireless 2.2.0 release notes say they were last checked with NEMESIS 1.17.1. NEMESIS 1.17.2 release notes describe compatibility checks and safety changes, but the projects' release notes do not establish that every later combination is validated. Keep them separate and do not infer cross-project install compatibility from co-location in this research repository.

## Ioniq 6-specific evidence

The imported Wireless repository contains `wireless-carplay-aa/tools/ioniq6/` offline integration tests. Its README says the tests require Python 3, Bash, Java and the HMG-API mod SDK; they use a synthetic fake head unit and do not require ADB, root or a physical head unit. The tests cover a CEEV Canadian product selector, patch apply/restore, selected firewall behavior, and explicit refusal cases.

Those tests do not load Android hooks or prove wireless projection works on a physical vehicle. Their private-stock verification requires the user's exact `/system` stock tree and must not be fabricated or replaced with synthetic stock.

HMG-API release notes list Ioniq 6 Canada 260206 as checked on a car, and Ioniq 6 USA/Canada 260903 as checked on a car in the source README. They do not establish support for every Korean Ioniq 6 firmware. Exact Korean head-unit product/firmware remains a required input for compatibility adjudication.

## Previous failed method and corrected method

The initial direct cross-repository blob-SHA reuse failed because GitHub requires blobs to exist in the destination repository. The connector's text-only blob fetch also could not decode binary assets.

Corrective path: a pinned GitHub Actions workflow cloned each public upstream commit server-side, copied the complete working tree including binary files, then generated and checked SHA-256 manifests before committing. This avoided text decoding and cross-repository blob reuse entirely.

## Remaining work

- [x] Full pinned source snapshots copied, including binary assets.
- [x] Original LICENSE files retained.
- [x] SHA-256 file-level verification completed.
- [x] Git tree inventories and source commit IDs recorded.
- [ ] Run the imported Ioniq 6 offline integration suite with the official HMG-API 1.1.0 SDK.
- [ ] Run project-specific builds/tests where reproducible toolchains are available.
- [ ] Validate against the user's exact Korean Ioniq 6 head-unit product and firmware.
- [ ] Perform any physical-car testing only with a recoverable backup and explicit user authorization.

No vehicle installation or modification was performed.
