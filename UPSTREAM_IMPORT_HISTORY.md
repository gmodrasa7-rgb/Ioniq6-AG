# Historical upstream import audit — superseded records

This file preserves the former append-only audit, including old counts, historical pin states, failed approaches and superseded conclusions. It is intentionally retained as provenance and is not the current state of the repository. For current file counts, exact upstream pins, checksum parity and compatibility boundaries, use [UPSTREAM_IMPORT_AUDIT.md](UPSTREAM_IMPORT_AUDIT.md).

---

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


## Latest upstream safety and exact-firmware adjudication (2026-12-03)

This section supersedes earlier installation guidance where it conflicts.

### Published release versions and compatibility boundary
- HMG-API 1.1.0 is the current published release (2026-11-28); its source is rc.10. Its release page says this is the last HMG-API release checked with NEMESIS, tested with NEMESIS 1.17.1 on a car. Later HMG-API releases and NEMESIS releases after 1.17.1 have not been checked together.
- NEMESIS 1.17.2 is the latest published release found (2026-11-28). Its release notes require HMG-API 1.1.0-rc.10 or later when HMG-API is installed. It also contains a critical 1.17.1 install safety fix.
- Do not use NEMESIS 1.17.1 or older as a workaround. Do not assume NEMESIS 1.17.2 + HMG-API 1.1.0 is jointly car-validated; published HMG-API says its last checked pairing is NEMESIS 1.17.1.

### Exact Korean Ioniq 6 app_process blocker
The current HMG-API `install/common/stock.txt` was inspected directly:
- Known stock MD5: `33f798115689d1859e8d2159dc88e7dc`.
- This known 9,492-byte binary is explicitly listed as checked for HMC/ECOHMC/KMC/ECOKMC US/Canada builds and KMC/ECOHMC Korea 260902.
- It explicitly says **HMC KOR 260902 is not checked**, along with newer Hyundai HMC images.
- The owner's exact vehicle is Hyundai Ioniq 6, CEEV.KOR, software `CEEV.KOR.S5W_M.V039.001.260902`; it is not established that its head-unit image uses the KMC/ECOHMC binary. The Ioniq 6 is a newer Hyundai model, and the stock list explicitly excludes HMC KOR 260902.
- Therefore HMG-API's installer may refuse this exact unit with "app_process isn't a known stock build". If it does, the refusal is the intended safety gate; do not bypass it. Capture the exact refusal line and Car Report and submit them upstream for stock-file verification.

### Current hook map and feature gaps
- Current upstream `docs/hook-points.md`: Hyundai Ioniq 6 KOR 260902 is mapper-generated, 335/393, not marked "checked on a car".
- The current catalogue explicitly lists several Wi-Fi access-point / network-management points as absent for this map, including `framework.network_management_service`, `framework.network_management_service.start_access_point`, `framework.wifi_configuration`, and projection AP configuration fields.
- Phone Projection service points `framework.pp_service.*` are absent on this map. These are needed by Wireless for projection-session identification/management.
- Wireless 2.2.0 manifest/confirmed-cars table lists Ioniq 6 CEEV only for USA 260507/260903 and Canada 260206/260903; it does not list CEEV.KOR 260902.
- Hence Wireless CarPlay/Android Auto is not supported/validated for this exact Korean build by the published package. Do not force the model, edit the manifest, or install it as an experiment.

### NEMESIS install route for Ioniq 6
The NEMESIS maintainer's service guide says its OTA update route is known not to work on Ioniq 6. It describes a USB update route, but that is not permission or a recommendation to install on this unit. The current head-unit app_process stock identity and compatibility gate must be resolved first. No install, flash, or system-file change was performed.

### Updated status
- Vehicle firmware identity: confirmed from owner screenshot.
- HMG-API map: exists; 335/393 mapped; not car-verified.
- Wi-Fi AP hooks: several missing for this map.
- Phone Projection session hooks: missing.
- Wireless package support: exact Korean firmware absent from manifest and confirmed-car list.
- HMG-API install safety gate: HMC KOR 260902 is explicitly not in checked stock list; exact Ioniq 6 app_process MD5 remains unknown.
- NEMESIS: latest published 1.17.2; Ioniq 6 OTA route known not to work; USB route not tested on this unit.
- Physical-car changes: none.

### Evidence links
- HMG-API 1.1.0 release and compatibility: https://github.com/Open-HMG/HMG-API/releases
- HMG-API current stock binary allowlist: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- HMG-API current hook catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- NEMESIS 1.17.2 release: https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.2
- NEMESIS Ioniq 6 OTA limitation and USB guide: https://xwtk.cloud/services/nemesis/
- Wireless confirmed cars: https://github.com/Open-HMG/hmgapi-wireless-cp-aa#confirmed-cars

## Next safe resolution steps
1. Export a fresh HMG-API Car Report from the exact Korean Ioniq 6; retain the report JSON and exact app_process refusal line if present.
2. Do not publish a full Car Report publicly without reviewing its contents; although HMG-API scrubs several network identifiers, review for remaining personal identifiers before sharing.
3. Open/update the HMG-API issue with exact vehicle, head-unit software, HMG-API version, NEMESIS version (if installed), Car Report and refusal line. Ask maintainers to verify the HMC KOR 260902 stock app_process MD5 and map.
4. Wait for a maintainer-published stock allowlist update and a map status change to "checked on a car".
5. Only after the stock gate and map verification pass, separately reassess NEMESIS/HMG-API coexistence and wireless feature support. Wireless additionally requires its manifest and missing Wi-Fi/Phone Projection hooks to be addressed upstream.
6. Until then, keep all vehicle software unchanged. Do not use FORCE, edited manifests, old installers, or forced sideloads.


### Release-pinned vendor refresh completed (2026-12-03)

The import workflow was changed from older development-branch snapshots to exact published release commits:
- NEMESIS v1.17.2: `96fb4fd8d65a7fa3fd25c4a3ce8b670da5450456`
- HMG-API v1.1.0: `03e6f251f9abb61b140ee46b4a29876ebd1de541`
- Wireless CarPlay + Android Auto v2.2.0: `41aff814374730c46cec52ab49c953d0f6368eb9`
- Other three extensions remain at their previously recorded exact commits pending separate release/compatibility review.

The import workflow completed successfully and regenerated the vendor trees, SHA-256 manifests, symlink inventories and Git tree inventories. Verified imported HMG-API files show the same current evidence: HMC KOR 260902 is not in the checked stock list; the Korean Ioniq 6 map is 335/393 and mapper-generated; Wireless confirms CEEV in US/Canada builds but not Korea 260902.

Import workflow run: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/46998165551
The offline integration workflow for the new release-pinned snapshot was still running at the time this note was written; do not treat the earlier 78/78 synthetic test as a test of these refreshed release pins.


## Final verification and corrected test interpretation (2026-12-03)

### Automated import and offline test results
- Release-pinned upstream import workflow: SUCCESS, run 46998283616.
- Offline integration workflow against imported release-pinned sources: SUCCESS, run 46998283637.
- The test log includes checks that known supported CEEV.USA 260507 remains accepted, unsupported CEEV USA/CAN products are rejected before writes, CarPlay firewall opt-in is scoped to hotspot ingress, original firewall rules are restored, and no route/forwarding changes remain.
- The same log explicitly reports: `skip Ioniq 6: private stock hashes (use --stock or IONIQ6_STOCK)`.
- Therefore the green workflow is a successful synthetic/offline integration test, NOT a test on the owner's Korean CEEV.KOR 260902 unit, and NOT proof of its private `app_process` hash or on-car compatibility.

### Exact evidence reconciliation
- Owner's screenshot identifies infotainment build `CEEV.KOR.S5W_M.V039.001.260902`.
- Imported HMG-API 1.1.0 `install/common/stock.txt` explicitly marks `HMC KOR 260902` as not checked. It does include known MD5 `33f798115689d1859e8d2159dc88e7dc` for several other named build families, including KMC/ECOHMC Korea; this is not proof that the owner's HMC/CEEV image has that MD5.
- Imported HMG-API `docs/hook-points.md` lists the Korean Ioniq 6 as mapper-generated, 335/393. It is not marked checked on a car. This supersedes the old 333/351 historical rc.5 note only as the current catalogue count; it does not establish a completed car check.
- Issue #310's later rc.8 report summary says 393 found / 0 not found, but its report JSON is not attached. This is evidence of a report summary, not independently auditable code-signature verification.
- Current HMG-API hook catalogue marks multiple Wi-Fi AP/network-management and Phone Projection hooks missing for this Korean map.
- Imported Wireless 2.2.0 manifest includes CEEV US/Canada combinations, but no CEEV.KOR 260902 entry. The Korea 260902 entry covers a list of Kia models, not CEEV. The package's own confirmed-cars page does not list Korean Ioniq 6.
- NEMESIS README says S5W_M Gen5W and firmware 250818+ meet its broad baseline requirements, but this is generic eligibility, not proof that this particular vehicle's exact binaries, install route, or add-on combinations are safe. The NEMESIS 1.17.2 changelog includes a safer app_process replacement; this does not override HMG-API's separate stock-binary refusal.

### What has actually been resolved
1. Six upstream source repositories are mirrored under separate vendor directories at pinned commits (see IMPORT_AUDIT/UPSTREAM_COMMITS.tsv); original licenses and source paths are retained.
2. Import workflow verified source checksums and symlink parity and completed successfully.
3. Release-pinned offline integration suite passed; private stock hash test was skipped as documented above.
4. Vehicle-specific support boundaries and blockers are recorded. No vehicle installation, flashing, or file modification has been performed.

### Remaining blockers that cannot be resolved from public sources alone
- Obtain a fresh Car Report from this exact vehicle and its actual stock `app_process` MD5. Do not infer the value from another Hyundai/Kia build.
- Have HMG-API maintainers verify and explicitly add the exact HMC/CEEV Korean stock binary to the allowlist, or explain the mismatch.
- Have maintainers complete the on-car map check and resolve the Wi-Fi AP / Phone Projection hooks before Wireless support can be considered.
- Do not add CEEV.KOR 260902 to Wireless `mod.json` locally as a purported fix: doing so would bypass the compatibility gate without supplying the missing hooks.
- No safe public-source-only action can produce the vehicle's private binary hash or validate live car behavior. The next meaningful evidence must originate from the unit itself.

### Test records
- Import: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/46998283616
- Offline integration: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/46998283637
- HMG-API issue #310: https://github.com/Open-HMG/HMG-API/issues/310
- HMG-API current stock list: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- HMG-API hook catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- Wireless confirmed cars: https://github.com/Open-HMG/hmgapi-wireless-cp-aa#confirmed-cars


## Evidence correction and permanent drift controls (2026-12-03)

### Later exact-vehicle report located
The prior audit wording "the later 393/393 JSON is not attached" was too broad and is corrected here:
- Issue #310 contains the original 1.0.2 report: 338 found / 5 not found.
- The same exact product `CEEV.KOR.0000.V039.001.260902` has a later HMG-API 1.1.0-rc.8 report in issue #374: 393 points found / 0 not found; map status `probed (hooks on)`.
- The JSON attachment is publicly linked from issue #374, but the bot directed it to the canonical per-build tracker #310. The current catalogue still labels the map "mapped on cars by HMG-API's own mapper", 335/393. The report and catalogue are therefore not yet reconciled in the public evidence. 393/393 means the rc.8 report found all then-current points; it does not itself certify maintainer-reviewed map signatures, prove current catalogue status, establish app_process allowlist eligibility, or prove Wireless dependencies.
- Issue #310 maintainer comment says the 18 stock files match the Korean Ioniq 6 map and asks for a 1.1.0-rc.5-or-later report to check the map on the car. The rc.8 report was later generated; its JSON should be consumed by the maintainer from #374 or reattached to #310.

### Latest upstream status rechecked
- Latest published HMG-API release remains 1.1.0 (2026-11-28). A separate test-only build `test-install-map-check-1` was published 2026-12-01 for PR #464; it is explicitly not a release and is intended only for contributors testing it.
- PR #464 proposes read-only install-time map checking and a Car Report for unverified maps, without bypassing the stock `app_process` gate. Its own tests are off-car only; the USB install duration, tile visibility and first-launch behavior remain untested on a car. It targets `release/2.0`, not 1.1.x.
- Latest releases checked: NEMESIS v1.17.2 (2026-11-28), HMG-API v1.1.0 (2026-11-28), Wireless CP/AA v2.2.0 (2026-11-28), HMG-API ADB v1.0.1 (2026-11-28).
- ADB was advanced to its published v1.0.1 commit `d10daa67b65400ce26283b8b49a65d836581452c`. The other three main pins remain at their exact release commits. ADB daemon and NEMESIS shortcut extensions have no latest GitHub Release, so their pinned commits remain unchanged.

### Persistent prevention added
- Added `.github/workflows/upstream-release-drift.yml`: weekly Monday check of latest published releases for NEMESIS, HMG-API, Wireless CP/AA and HMG-API ADB against `IMPORT_AUDIT/UPSTREAM_COMMITS.tsv`.
- The monitor opens or comments on one deduplicated GitHub issue when a release tag advances. It deliberately does NOT auto-import, auto-update pins, build a vehicle package, or install anything. Human review of diffs, license, compatibility and tests is required.
- Updated the ADB source pin to its published v1.0.1 release. A new import is requested so vendor tree, checksums, symlink inventory and source commit ledger match this release.
- The weekly monitor is a drift detector, not proof of vehicle compatibility. It cannot close the vehicle-specific blockers below.

### Upstream maintainer follow-up
A comment was prepared to ask maintainers to reconcile #374's 393/0 report with #310's map status, confirm actual hook gaps, and verify the exact Korean HMC/CEEV app_process hash. The GitHub integration rejected posting to the upstream issue with HTTP 403 (resource not accessible by integration); no upstream comment was posted.

### Remaining vehicle-only conditions (not solvable from public repository data)
1. The actual stock `app_process` bytes/hash from this unit are not exposed in the report summary and cannot be inferred from the shared MD5 used by other builds.
2. HMG-API `stock.txt` still lists HMC KOR 260902 as not checked. Do not force installation.
3. Current hook catalogue still lists Wi-Fi AP/network-management points missing for Korean Ioniq 6. The rc.8 393/0 report needs maintainer-level reconciliation before treating the map as verified.
4. Wireless 2.2.0 still has no `CEEV.KOR 260902` entry. Do not locally add it: the missing dependencies and firmware-specific behavior are not proven.
5. PR #464 test build is not a production fix and is not on-car validated for this vehicle.
6. No vehicle-side install, flash, root, or system-file modification was performed.

### Primary records
- #310 canonical build tracker: https://github.com/Open-HMG/HMG-API/issues/310
- #374 later 393/0 report: https://github.com/Open-HMG/HMG-API/issues/374
- #464 unverified-map install-check PR: https://github.com/Open-HMG/HMG-API/pull/464
- HMG-API test-only build: https://github.com/Open-HMG/HMG-API/releases/tag/test-install-map-check-1
- Current stock allowlist: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- Current hook catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- Wireless compatibility list: https://github.com/Open-HMG/hmgapi-wireless-cp-aa#confirmed-cars


### CI ordering defect found and corrected (2026-12-03)
A further audit found that the earlier offline-test workflow watched only `IMPORT_REQUEST.md`. The import and test jobs were triggered by the same request commit and ran in parallel, so the green test run could check out the pre-import tree rather than the newly generated vendor snapshot. Earlier wording that unconditionally called run 46998283637 a test of the refreshed imported tree was therefore too strong and is withdrawn.
- Fixed `.github/workflows/test-ioniq6-offline.yml` to trigger on `vendor/**`, `tests/**`, and its own workflow changes, in addition to `IMPORT_REQUEST.md`.
- This ensures the import workflow's vendor commit triggers a second integration run against the actual committed vendor tree.
- The run caused by the current ADB 1.0.1 refresh request is still in progress; its result must be checked after the vendor commit. Do not claim it passed until the post-import run completes successfully.
- This correction preserves the historical successful run as a successful run, but narrows its evidentiary meaning.

### Current pin update in progress
- HMG-API ADB v1.0.1 release commit: `d10daa67b65400ce26283b8b49a65d836581452c`.
- Import workflow now pins this exact release commit. The import run for request commit `57a215241bd83ab546ba5786bfab38332b35089e` is in progress.
- The post-import test trigger has been repaired so the next vendor commit receives its own test run.


### ADB release import result (2026-12-03)
- Import workflow run `47001206008`: SUCCESS. `IMPORT_AUDIT/UPSTREAM_COMMITS.tsv` now records HMG-API ADB v1.0.1 commit `d10daa67b65400ce26283b8b49a65d836581452c`; the other five exact pins remain unchanged.
- Post-import offline integration run `47001267260` checked out the imported tree and completed SUCCESS: 78 passed, 0 failed, 1 skipped. The skipped check is the private Korean Ioniq 6 stock-binary hash (`private stock hashes`); therefore this validates synthetic package behavior and rollback logic, not the real Korean vehicle's app_process identity or live operation.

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


---

Historical file preserved verbatim before the current-status audit was normalized. Use UPSTREAM_IMPORT_AUDIT.md for the current tree snapshot.
