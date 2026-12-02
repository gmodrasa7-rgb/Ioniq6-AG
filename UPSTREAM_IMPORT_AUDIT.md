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


## Offline Ioniq 6 integration test result

Workflow: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/46993412623
Result: `success`
Official SDK: HMG-API 1.1.0 mod SDK
SDK SHA-256: `2e4eba9f370b5536d1e38bdf12cba5436fdb2c784505842e1ccd6660e9d5ef8f`
Assertions: 78 passed, 0 failed.

Verified by the synthetic suite:
- Exact CEEV CAN 260206 and CEEV USA 260206 selectors accepted; CEEV CAN 260903 V016.010 selector accepted.
- Unsupported product/firmware combinations rejected before system writes.
- Patch planning, apply, disable and restore behavior exercised against a disposable fake head unit.
- File restoration checked byte-for-byte.
- Wireless projection feature flags and HMG-API hotspot request checked.
- Default firewall behavior creates no rule.
- Opt-in Android Auto and CarPlay firewall rules constrained to expected hotspot interfaces/subnets/ports; no route or forwarding changes.
- Cleanup removes owned rules while preserving another mod's rule.
- Bad feature configuration fails the result hash without writing the fake /system.

Scope limitation: this is an upstream-provided synthetic integration suite, not a real-car test. It does not load Android hooks or prove actual wireless projection, Bluetooth, audio, HUD, or vehicle controls on a physical Ioniq 6. The optional private-stock mode was not run because the user's exact Korean head-unit stock tree was not supplied.

## Community extension triage

Additional GitHub discovery found community HMG-API mods beyond the official Open-HMG repositories. They were not copied into the verified vendor set because their current public evidence is for other models or generic Gen5W compatibility without Ioniq 6-specific validation:

| Repository | Public compatibility evidence | Decision |
|---|---|---|
| https://github.com/lemoyneiv/hmgapi-comfort | Tested table names Ioniq 5 US 260507/260903, not Ioniq 6 | Excluded from verified Ioniq 6 imports |
| https://github.com/lemoyneiv/hmgapi-tile-manager | Generic Gen5W HMG-API mod; no Ioniq 6-specific test found | Candidate only |
| https://github.com/lemoyneiv/hmgapi-bounce | Generic Gen5W HMG-API 1.1.0+; no Ioniq 6-specific test found | Candidate only |
| https://github.com/AwsomeFox/hmgapi-car-sound | Tuned/tested on 2024 Ioniq 5 Limited Bose | Excluded from verified Ioniq 6 imports |
| https://github.com/amc2002/hmgapi-qipad-star | Kia EV6 test vehicle | Excluded |
| https://github.com/AMDHome/hmgapi-per-source-volume | Kia Niro EV DE22EV test vehicle | Excluded |
| https://github.com/jay-park-lab/hmgapi-nx4-kor | Hyundai Tucson NX4 Korean-specific project | Excluded |
| https://github.com/loredous/hkg-community-catalog | Catalog examples identify Ioniq 5 and EV6 packages, no Ioniq 6-specific entry found | Catalog only |

This is a compatibility-evidence filter, not a claim that generic mods cannot work. Candidate mods should be separately reviewed for license, source commit, hook points, rollback behavior and exact vehicle support before importing or testing.

## Updated verification status

- [x] Full pinned source snapshots copied, including binary assets.
- [x] Original LICENSE files retained in all six imported projects.
- [x] SHA-256 checks for all 1,258 imported files passed.
- [x] Git tree inventories and source commit IDs recorded.
- [x] Second import run completed successfully with no changes (idempotence check).
- [x] Ioniq 6 offline synthetic integration suite: 78 passed, 0 failed.
- [ ] Project-specific full builds/tests for all six repositories.
- [ ] Exact Korean Ioniq 6 head-unit product/firmware compatibility verified.
- [ ] Physical-car testing.

## Ioniq 6 compatibility findings from upstream documentation

The Wireless CarPlay + Android Auto project explicitly lists these documented Ioniq 6 combinations:
- USA: 260507 and 260903
- Canada: 260206 and 260903

Its confirmed-cars page says the listed combinations have documented on-car results. Korea 260902 is not listed for Ioniq 6. The HMG-API supported-cars list likewise does not establish Korean Ioniq 6 hook-map support. Do not infer Korean support from US/Canadian CEEV profiles.

The upstream HMG-API maintainers announced separation from NEMESIS after real head-unit boot failures involving NEMESIS 1.17 and HMG-API. The projects' different ownership of `app_process` and recovery scripts is a safety-critical compatibility boundary. The repository therefore keeps both projects and their extension packages in separate directories; no combined installer was created.

Published release notes observed:
- NEMESIS v1.17.2 is the latest published release. Its notes describe safer `app_process` replacement and USB recovery. The imported main-branch snapshot has its own commit ID and may contain unreleased development changes; do not label the imported branch snapshot as v1.17.2.
- HMG-API v1.1.0 is the latest published release and is the last release checked with NEMESIS 1.17.1.
- Wireless CarPlay + Android Auto v2.2.0 is the latest published release and is the last release checked with NEMESIS 1.17.1.

Sources: [HMG-API separation announcement](https://github.com/Open-HMG/HMG-API/discussions/444), [Wireless confirmed cars](https://github.com/Open-HMG/hmgapi-wireless-cp-aa), [NEMESIS v1.17.2](https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.2), [HMG-API v1.1.0](https://github.com/Open-HMG/HMG-API/releases/tag/v1.1.0), [Wireless v2.2.0](https://github.com/Open-HMG/hmgapi-wireless-cp-aa/releases/tag/v2.2.0).


## Owner-provided vehicle software identity (2026-12-03)

The owner supplied a vehicle software screenshot showing:
- Head unit family: Standard Gen5W BlueLink
- Model/product code: `CEEV.KOR`
- Infotainment build: `CEEV.KOR.S5W_M.V039.001.260902`
- Vehicle-system version shown separately: `23.7.2`

Hyundai's official Korea software-version page identifies this exact infotainment build as the Ioniq 6 Standard Gen5W BlueLink software, paired with software version `KOR.19.47.63.000.511.0` and product code `CE1AE.S5BMC.KR`. This confirms the model/family identity; the separate vehicle-system version `23.7.2` is not the infotainment build suffix and should not be used as a firmware selector.

## Corrected HMG-API support adjudication for CEEV.KOR 260902

Important correction to the earlier compatibility summary: HMG-API's current CHANGELOG does contain a Korean Ioniq 6 map. The 1.1.0-rc.5 changelog says `CEEV.KOR` 260902 has 333 of 351 hook points, sourced from a 1.0.2 Car Report, and is still **waiting for an on-car check**. Thus it is not accurate to say that HMG-API has no Korean Ioniq 6 map. It is also not accurate to call the map fully validated: 18 of 351 points are not mapped, and the map awaits a real-car check.

This map status does not establish Wireless CarPlay/Android Auto support. The Wireless project's documented confirmed-car table lists Ioniq 6 USA 260507/260903 and Canada 260206/260903, but does not list Korea 260902. HMG-API's changelog further states that Phone Projection service hook points are missing on maps made only from Car Reports until a newer report maps them; these points are used by Wireless to manage which phone is projecting. Therefore, for this exact Korean firmware:
- HMG-API: partial hook map exists (333/351), awaiting real-car validation.
- Wireless CarPlay/Android Auto: not confirmed; do not install or claim support.
- HUD/cluster navigation: not confirmed for this firmware.
- NEMESIS: Gen5W family match alone does not prove safe compatibility with HMG-API or a given package.

Sources:
- Hyundai Korea official version table: https://update.hyundai.com/KR/KO/updateNoticeView/software-version
- HMG-API CHANGELOG: https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
- Wireless confirmed cars: https://github.com/Open-HMG/hmgapi-wireless-cp-aa

## Updated vehicle-specific remaining work

- [x] Exact head-unit product and infotainment build identified from owner screenshot.
- [x] HMG-API map existence and 333/351 completeness checked against upstream changelog.
- [ ] Obtain an owner-generated HMG-API Car Report from this exact unit, then compare every mapped/missing point and verify-map output.
- [ ] Validate the missing 18 hook points and Phone Projection service hooks from the exact Korean stock files.
- [ ] Confirm hotspot/Wi-Fi capability and feature files on the exact unit.
- [ ] Only after those checks, assess NEMESIS/HMG-API install sequencing and rollback. No vehicle changes without explicit owner approval.


## Reconciliation update: Korean Ioniq 6 map evidence (2026-12-03)

The earlier 333/351 statement is the historical map creation note in HMG-API 1.1.0-rc.5 CHANGELOG (map created from a HMG-API 1.0.2 report). It is not the latest hook catalogue status.

The same pinned HMG-API source snapshot also contains `docs/hook-points.md`, which lists:
- Hyundai Ioniq 6 KOR 260902: `mapped on cars by HMG-API's own mapper`, 335 of 393 points.
- The map is not listed as "checked on a car" in the supported-cars table.

Issue #310, "Car tracker: Hyundai Ioniq 6 — Korea 260902 (CEEV)", provides further evidence:
- Original report: `CEEV.KOR.0000.V039.001.260902`, HMG-API 1.0.2, 338 found, 5 not found.
- Maintainer comment: 1.1.0-rc.5 added the map; the report's 18 stock files match the map; the 1.0.2 report knew fewer points.
- Later GitHub Actions bot comment: a 1.1.0-rc.8 report for the same product reports 393 points, 0 not found, but the JSON report was not attached to the issue. This is a report-summary signal, not independent verification of all hook signatures or a completed "checked on a car" status.

Critical feature gap:
- HMG-API CHANGELOG says nine `framework.pp_service.*` Phone Projection service points were added for wireless projection session tracking.
- The changelog explicitly says these points are missing on maps made from Car Reports until a newer report maps them.
- `docs/hook-points.md` lists `framework.pp_service` as not present on CEEV.KOR 260902.
- Wireless mod uses projection-manager hooks to identify which phone is projecting and coordinate connection/disconnection. This is a material gap for the wireless feature.

Wireless manifest check:
- The imported Wireless 2.2.0-rc.9 manifest includes CEEV on USA 260507, USA 260903, Canada 260206, and Canada 260903.
- It does not include CEEV + KOR + 260902.
- The official confirmed-car table likewise has no Korean Ioniq 6 result.
- Therefore, do not sideload the Wireless package by editing its manifest or forcing model selection. That would bypass the project's compatibility gate, not solve the missing hooks.

Current adjudication for this exact unit:
1. Head-unit identity: confirmed from owner screenshot and Hyundai's official software table.
2. HMG-API Gen5W base support: project states HMG-API runs on Gen5W units; its map for this exact product exists.
3. HMG-API hook-map status: partial map documented (335/393); a later rc.8 report summary says 393/393 points found, but its JSON is not attached and official "checked on a car" status remains absent.
4. Wireless CarPlay/Android Auto: unsupported by the published manifest for this product/region/firmware; not confirmed.
5. Phone Projection manager integration: key `framework.pp_service.*` points are listed missing for this map; this is a concrete blocker for the Wireless mod's phone-session manager.
6. NEMESIS/HMG-API coexistence: do not combine based only on co-location; HMG-API 1.1.0 is the last release checked with NEMESIS 1.17.1. Use the upstream separation guidance and do not create a combined installer.

Evidence links:
- HMG-API CHANGELOG: https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
- HMG-API hook catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- HMG-API issue #310: https://github.com/Open-HMG/HMG-API/issues/310
- Phone Projection hook issue #331: https://github.com/Open-HMG/HMG-API/issues/331
- Wireless manifest: https://github.com/Open-HMG/hmgapi-wireless-cp-aa/blob/main/wireless-carplay-aa/mod.json
- Wireless confirmed cars: https://github.com/Open-HMG/hmgapi-wireless-cp-aa#confirmed-cars

## Corrective next steps

- [x] Confirm exact product `CEEV.KOR.0000.V039.001.260902` from owner screenshot.
- [x] Inspect current hook catalogue rather than relying only on old rc.5 changelog count.
- [x] Inspect the actual Wireless manifest for model/region/firmware gating.
- [ ] Obtain the actual JSON from a current HMG-API 1.1.0-or-later Car Report on this exact unit; inspect every hook point and code signature. Issue #310 already has a 1.0.2 report (338 found, 5 not found); a later 1.1.0-rc.8 report summary says 393 found, 0 not found, but its JSON is not attached.
- [ ] Have the maintainer validate the map with "Check the map on this car" and publish the exact result. A map-probe summary is not the same as a completed, maintainer-verified map status.
- [ ] Do not enable Wireless until the manifest and required Phone Projection/session hooks support CEEV.KOR 260902.
- [ ] Check the installer’s stock app_process gate on this exact build before any install; official 1.1.0 release notes say newer Hyundai builds including Ioniq 6 were not yet checked. If refused, it should make no changes; preserve the exact install.log line for maintainers.
- [ ] Only then plan isolated parked-car testing with rollback. No driving-time testing or blind system-file changes.

## Remaining work

- [x] Full pinned source snapshots copied, including binary assets.
- [x] Original LICENSE files retained.
- [x] SHA-256 file-level verification completed.
- [x] Git tree inventories and source commit IDs recorded.
- [x] Run the imported Ioniq 6 offline integration suite with the official HMG-API 1.1.0 SDK (78 passed, 0 failed).
- [ ] Run project-specific builds/tests where reproducible toolchains are available.
- [ ] Validate against the user's exact Korean Ioniq 6 head-unit product and firmware.
- [ ] Perform any physical-car testing only with a recoverable backup and explicit user authorization.

No vehicle installation or modification was performed.
