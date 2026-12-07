# IVS-0R Upstream Delta Audit — Ioniq 6 Korea CEEV

Audit date: 2026-12-03 (KST)  
Repository base: `main` @ `6418eb75069451e2dd6989701f24f4fff5a16bd8`  
Audit branch: `research/ivs0r-upstream-correction-20261203`  
Vehicle profile: 2023 Hyundai Ioniq 6, Korea, owner-supplied `CEEV.KOR.S5W_M.V039.001.260902`; owner states Built-in Cam is installed; exact trim/HDA II status has not been independently checked.  
Scope: public upstream evidence, owner-supplied records already in this repository, and safe implementation decisions. No vehicle-side action or live API request was performed.

## Executive decision

**Do not install or update NEMESIS/HMG-API/Korea Projection on the physical vehicle as an exploratory combined stack.** This is not a claim that the projects cannot work together in every configuration. It reflects a documented HMG-API/NEMESIS startup-file ownership conflict, an incomplete HMG-API 2.0 migration/recovery path, and the lack of an exact-car end-to-end test for the proposed combination.

**The Korean CEEV 260902 car is not wholly unsupported.** New evidence was found:
- HMG-API issue #374 reports the exact CEEV.KOR 260902 product on HMG-API 1.1.0-rc.8, with the map probed, hooks on, and 393/393 points found. The issue was folded into #310; the maintainer requested the JSON report in the tracker.
- HMG-API issue #310 contains an earlier 1.0.2 report (338 found, 5 not found); the maintainer said its 18 stock files matched the new CEEV KOR 260902 map.
- Korea Projection's current README lists 2023 Ioniq 6 (CEEV) among supported vehicles. Its exact CEEV tracker #522 remains open and contains mixed reports, including wireless connection failures and HUD/TBT defects.

This corrects the previous overly broad statement that the Korean Ioniq 6 had no physical HMG-API report. It does **not** prove the owner's current head-unit binary identity, complete stock-map verification, stable wireless projection, or a safe install/recovery path.

## 1. Upstream release state

### NEMESIS

- Current latest stable release page reviewed: **1.17.2**.
- The 1.17.3 heading in a README changelog is not evidence of a published 1.17.3 release.
- 1.17.2 improves the LivePatch `app_process.real` write sequence and emergency USB handling. This is a software improvement, not proof of compatibility with this exact CEEV head unit.
- Option 2 is a USB update-package path that avoids the Engineering Mode DSP OTA menu. It still requires exact package preparation, owner interaction with the installer, and compatible system state. It is not an automatic guarantee of root installation or rollback.

Sources:
- https://github.com/xwtk/hmg_nemesis/releases
- https://github.com/xwtk/hmg_nemesis/blob/main/README.md

### HMG-API

- Latest stable release page reviewed: **1.1.0**, commit prefix `03e6f25`, released 2026-11-28.
- HMG-API 1.1.0 explicitly says it is the last release checked with NEMESIS. It was tested with NEMESIS 1.17.1 on a car; NEMESIS releases after 1.17.1 have not been checked with this HMG-API release.
- The maintainers announced separation on 2026-11-28. The reason is conflicting ownership of startup files, including `app_process` and `install-recovery.sh`; they reported real head units that failed to start Android after NEMESIS 1.17 / HMG-API interactions.
- HMG-API 2.0 is **not released** in the release page reviewed. Issue #468 is an incomplete release checklist. Important unchecked work includes the guided migration, non-Android recovery tested on a car, standalone install path, install/uninstall serialization, map verification, and further boot/recovery tests.
- The test build `test-install-map-check-1` is explicitly a test build, off-car only unless separately stated. It is not a stable release and must not be installed as a workaround.

Sources:
- https://github.com/Open-HMG/HMG-API/releases
- https://github.com/Open-HMG/HMG-API/discussions/444
- https://github.com/Open-HMG/HMG-API/issues/468
- https://github.com/Open-HMG/HMG-API/issues/397

### Korea Projection

- Latest stable release page reviewed: **1.8.2**, tag `v1.8.2`, commit prefix `8ac5bee`, published 2026-11-30.
- Release asset `korea-projection-1.8.2-usb.zip` published SHA-256: `b4202a56936e44a0d1f349ede55af5ac8f88c9f34b6ada4c4932d3569a0a1110`.
- The release includes Korean wireless mode 2.4.11 and its own Korea-specific HMG-API wireless package. The release explicitly says to update HMG-API only and **not** update the wireless mode separately, because the Korea build is different.
- Declared requirements: NEMESIS 1.17.2 or later and HMG-API 1.1.0 or later. The release's listed vehicle checks include Niro, K8, Sorento, Staria and Avante; those checks do not establish an exact CEEV Ioniq 6 regression pass.
- README currently lists 2023 Ioniq 6 (CEEV) as confirmed for wireless Android Auto, but the dedicated CEEV tracker #522 remains open and contains mixed results. The tracker includes an owner report of no built-in Wi-Fi, a dongle test that did not initially bring up the AP, a later wireless CarPlay connection with intermittent disconnects, and HUD/TBT issues. Treat the README support label as feature/variant evidence, not a guarantee for every unit or phone.
- Korea Projection 1.8.2's NEMESIS 1.17.2 + HMG-API 1.1.0 combination was reported working on a Niro, not demonstrated as a full stable stack on this exact CEEV Ioniq 6.

Sources:
- https://github.com/StopDragon/korea-projection/releases/tag/v1.8.2
- https://github.com/StopDragon/korea-projection
- https://github.com/StopDragon/korea-projection/issues/522

## 2. Exact CEEV KOR evidence — correction to prior map status

### HMG-API Car Reports

- Issue #310: `CEEV.KOR.0000.V039.001.260902`, HMG-API 1.0.2, 338 found / 5 not found. Maintainer response: the 18 stock files in the report match the `hyundai/ceev/kor/260902` map; 1.1.0-rc.5 contained the newer map.
- Issue #374: same exact product, HMG-API 1.1.0-rc.8, build `939484e`, status `probed (hooks on)`, 393 found / 0 not found. This issue was closed as a duplicate of #310; its JSON attachment was linked in a comment.
- The current HMG-API hook-point catalogue's mapper-derived count (335/393) and a car report's probe result (393/393) are different evidence types. Do not collapse them. The report's `probed` state is not the same as a maintainer-marked stock-derived `verified` map.
- The 393/393 report establishes that the 1.1.0-rc.8 probe found the 393 points on a CEEV KOR 260902 head unit. It does not establish the exact stock `app_process` hash for the owner's current car, nor validate every mod or wireless projection feature.
- Upstream `install/common/stock.txt` still has product-variant-specific caveats. The supplied firmware string alone does not prove that the installed binary matches an accepted stock hash. Never bypass a refusal or force an unknown binary.

Sources:
- https://github.com/Open-HMG/HMG-API/issues/310
- https://github.com/Open-HMG/HMG-API/issues/374
- https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md

### Korea Projection CEEV reports

- Dedicated tracker: https://github.com/StopDragon/korea-projection/issues/522
- The tracker's reports show the CEEV 260902 family is recognized and can launch the package, but internal Wi-Fi availability and projection success vary. Some reports use an external USB Wi-Fi dongle.
- A report with `pkgver 1.8.1` recorded wireless CarPlay as connected but frequently disconnecting; the maintainer attributed the observed disconnect to a weak Wi-Fi/dongle link and asked for a fresh report after 1.8.2.
- A separate 1.8.2 CEEV report recorded wireless CarPlay connected but incomplete/stale HUD/cluster TBT. This is evidence of a working subset and a remaining defect, not a blanket success.
- The owner's older CEEV report in this tracker records wired CarPlay/TBT via a Carlinkit-type dongle and no built-in Wi-Fi message. This does not prove the current state after later software updates.

## 3. Harness and CAN-FD claim correction

Current commaai/opendbc `opendbc/car/hyundai/values.py` maps:
- Ioniq 6 2023-24 **without HDA II** → `hyundai_l`.
- Ioniq 6 2023-24 **with HDA II** → `hyundai_p`.

Therefore the proposed `HDA II = Hyundai K` mapping is not supported by current opendbc. Do not select a harness until the exact trim/HDA II status and physical connector are verified. Built-in camera fitment is not itself a harness selector in this opendbc entry.

The `hmgapi-adbd` project is a key-checking ADB daemon replacement for Gen5W Android 4.4.2; it is not a CAN-FD bridge or USB CAN driver. Its README says it is not released and is for testing only.

The existence of a Hyundai CAN-FD DBC, `gs_usb`, or a harness pinout does not prove that:
- the Ioniq 6 head unit has a usable Linux/Android driver for a given USB CAN-FD adapter;
- the selected port exposes the required bus;
- a 100Hz command stream is accepted or safe;
- MDPS, VCU or IEB commands are authorized.

**Implementation boundary:** this repository will not add code that generates or transmits steering, propulsion or braking commands, nor a 100Hz CAN control daemon. A safe future telemetry experiment may use a physically transmit-disabled/passive observer on an isolated bench, with no vehicle actuation and no modification of safety-critical wiring. No hardware purchase is assumed.

Sources:
- https://github.com/commaai/opendbc/blob/master/opendbc/car/hyundai/values.py
- https://github.com/Open-HMG/hmgapi-adbd
- https://github.com/commaai/opendbc/blob/master/opendbc/dbc/generator/hyundai/hyundai_canfd.dbc

## 4. Official Hyundai Developers path — implementation boundary

Existing repository evidence records:
- The owner reported the Ioniq 6 activation completed.
- A supplied console screenshot showed 19 API operations approved.
- OAuth vehicle access consent, third-party data consent, carId retrieval and the first live DTE/odometer request remain NOT RUN.
- Account Redirect URL, Data API Redirect URL and Data API Callback URL are distinct and must be actual reachable HTTPS endpoints.
- The project Client Secret was intentionally supplied in a screenshot for this task; the value is not reproduced or stored here. Do not repeat it in chat, logs or GitHub.

Official Hyundai guide confirms:
- OAuth authorize endpoint and token endpoint.
- Exact registered Account Redirect URL matching.
- Separate vehicle access authorization and third-party personal-data consent.
- Vehicle list/carId followed by permitted data API calls.
- The Korean DTE sample uses the `dev.kr-ccapi.hyundai.com` data host, while the OAuth sample uses the `prd.kr-ccapi.hyundai.com` host; follow the current Console environment rules and never mix credentials/environments casually.
- The Hyundai guide reviewed describes the consent step but does not publish the Hyundai-specific consent request endpoint in the visible guide text. A similarly named endpoint found in the Genesis specification is Genesis-specific and must **not** be copied into Hyundai integration.
- Hyundai's data API catalogue describes vehicle data, not a documented general third-party steering/braking/propulsion control API.

Next engineering gate:
1. Obtain the exact Hyundai-branded consent-request API specification from the project's API Management/specification page or Hyundai Developers support.
2. Confirm the exact Account Redirect URL, Data API Redirect URL and Callback URL in Console.
3. Implement the callback and consent flow only from that official Hyundai spec.
4. Use a narrow read-only endpoint allowlist, beginning with DTE or odometer.
5. Keep Client Secret and tokens in an owner-controlled secret store; redact VIN, carId, location and trip data.
6. Implement consent withdrawal/callback handling and immediate deletion/stop-polling as required by Hyundai.
7. Do not persist raw personal or location data until the project's applicable retention terms are confirmed.

Sources:
- https://developers.hyundai.com/web/v1/hyundai/guide_api
- https://developers.hyundai.com/web/v1/hyundai/guide_console
- https://developers.hyundai.com/web/v1/hyundai/data_api
- https://developers.hyundai.com/web/v1/hyundai/privacy_policy
- https://developers.hyundai.com/web/v1/genesis/specification/data (Genesis-only; explicitly not used as Hyundai endpoint)

## 5. Corrected decision matrix

| Component | Current evidence | Decision for this car |
|---|---|---|
| NEMESIS 1.17.2 | Latest stable reviewed; CEEV platform family plausible; exact install not proven | No install/update until independent recovery + exact binary gate |
| HMG-API 1.1.0 | Latest stable; CEEV KOR 260902 has a 1.1.0-rc.8 393/393 probe report; 1.1.0 itself not re-tested on this exact car in the cited report | Do not install as a new exploratory stack |
| HMG-API 2.0 | Incomplete checklist; no stable release or proven non-Android recovery | No test build on vehicle |
| Korea Projection 1.8.2 | Latest stable; CEEV listed, mixed exact-car results, dongle dependency likely for this unit | Do not install until the HMG-API/NEMESIS stack is resolved; do not separately update its bundled Korea wireless mod |
| opendbc harness | HDA II maps to P; without HDA II maps to L | Identification only; no purchase/connection until trim and connector verified |
| CAN command daemon | No safe proof of interface or authority | Excluded; no steering/throttle/brake transmission |
| Hyundai Developers API | Owner-reported project activation + 19 approved APIs; OAuth/consent/carId/live read not run | Preferred next implementation, read-only |
| Galaxy S20 Ultra | Available user device; no Comma 4 or Chestnut | Use for owner-operated consent, USB preparation and passive data capture only where supported; no unsupported live vehicle-control claim |

## 6. Concrete work completed in this audit

- Rechecked current upstream release pages and the HMG-API 2.0 checklist.
- Retrieved the exact HMG-API CEEV KOR 260902 issue tracker and the 393/393 rc.8 probe report.
- Retrieved the Korea Projection 1.8.2 release details and exact CEEV issue tracker, including the mixed connection/TBT reports.
- Rechecked current opendbc Ioniq 6 harness assignments.
- Corrected the earlier overstatement that the Korean CEEV car had no physical HMG-API probe report.
- Preserved the unresolved binary identity, recovery, wireless stability, OAuth consent endpoint and live data-call boundaries.
- No vehicle settings, firmware, root state, wiring, account permissions, credentials or API state were changed.

## 7. Falsification checklist / next evidence

- [ ] Exact built-in camera and trim/HDA II status from vehicle specification; do not infer from firmware string.
- [ ] Exact installed `app_process` identity/hash from a redacted Car Report, if a supported safe report path becomes available.
- [ ] Determine whether the 393/393 rc.8 report JSON contains a verified stock-map state or only probe state; do not upgrade `probed` to `verified`.
- [ ] Check whether Korea Projection 1.8.2 has a later CEEV report with stable AA and CarPlay after the earlier intermittent reports.
- [ ] Obtain Hyundai's official Hyundai-specific third-party consent endpoint specification.
- [ ] Configure real HTTPS redirect/callback endpoints and run OAuth only after the user stores secrets privately.
- [ ] First live read-only DTE/odometer request, with redacted receipt and provider timestamp.
- [ ] Run CI on this branch and preserve the exact workflow receipt before proposing a merge.

## Evidence references

- NEMESIS 1.17.2: https://github.com/xwtk/hmg_nemesis/releases
- HMG-API 1.1.0 release: https://github.com/Open-HMG/HMG-API/releases
- HMG-API separation: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API 2.0 checklist: https://github.com/Open-HMG/HMG-API/issues/468
- HMG-API CEEV KOR tracker: https://github.com/Open-HMG/HMG-API/issues/310
- HMG-API CEEV KOR 393/393 report: https://github.com/Open-HMG/HMG-API/issues/374
- Korea Projection 1.8.2: https://github.com/StopDragon/korea-projection/releases/tag/v1.8.2
- Korea Projection CEEV tracker: https://github.com/StopDragon/korea-projection/issues/522
- opendbc Ioniq 6 harness mapping: https://github.com/commaai/opendbc/blob/master/opendbc/car/hyundai/values.py
- Hyundai API guide: https://developers.hyundai.com/web/v1/hyundai/guide_api


## 8. 2026-12-04 upstream release cross-check — documentation drift correction

This section is an append-only correction. It does not erase the 2026-12-03 observations or authorize a vehicle-side change.

### Release-page vs README state

- NEMESIS latest published release page still resolves to **v1.17.2** (published 2026-11-28). The current main README changelog now contains a **1.17.3** heading and changes, but the latest-release page does not show a published 1.17.3 release. Treat 1.17.3 as unreleased/unconfirmed until a tagged release and assets are published. Do not install from a changelog heading.
- HMG-API's current **Releases** page lists **HMG-API 1.1.0** as the latest stable release (2026-11-28), and separately lists test-install-map-check-1 as a pre-release/test build (2026-12-01) explicitly tested off-car only. The current HMG-API README still says Status: 1.0.2; 1.1.0-rc.10 out for testing. This is a release-documentation inconsistency. For publication status, use the Releases page; for vehicle coverage, use the current README support table and exact car issues. Do not mislabel 1.1.0 stable as a test build, and do not mislabel the Dec 1 test build as a stable release.
- HMG-API 1.1.0 release notes say its code is the 1.1.0-rc.10 code after a beta and ten release candidates. They also say it is the last HMG-API release checked with NEMESIS; the reported on-car check was with NEMESIS 1.17.1. The release explicitly does not establish testing with later NEMESIS releases.
- NEMESIS v1.17.2 release notes state that NEMESIS 1.17+ refuses HMG-API older than 1.1.0-rc.10 and describes the LivePatch compatibility guard. This is a version-floor/install guard, not evidence of an exact Korean CEEV end-to-end test with the current full stack.
- Korea Projection v1.8.2 remains the latest published release. Its release notes require NEMESIS 1.17.2+ and HMG-API 1.1.0+, but the release's listed on-car checks are Niro, K8, Sorento, Staria and Avante; it does not report a completed full-stack regression test on this exact Korean CEEV Ioniq 6. Its CEEV tracker remains the controlling exact-variant evidence, with mixed reports.

### Corrected decision

| Component | Published status as of 2026-12-04 | Exact CEEV Ioniq 6 evidence | Decision |
|---|---|---|---|
| NEMESIS | v1.17.2 latest release; README 1.17.3 heading is not a release | Gen5W S5W_M family plausible; exact install/recovery not proven | HOLD physical install |
| HMG-API | v1.1.0 stable release; test-install-map-check-1 is off-car test build | rc.8 393/393 probe report exists; not a current 1.1.0 stable on-car regression | HOLD physical install |
| Korea Projection | v1.8.2 latest release | CEEV tracker mixed; release on-car checks do not include this exact car | HOLD physical install |

### OpenAI custom MCP constraint correction

Current OpenAI Help Center documentation says custom MCP server setup is web-only; full custom MCP is available to Business and Enterprise/Edu, while Pro has read/fetch permissions. This user's current Free plan is not documented as eligible for custom MCP. Therefore do not promise direct two-way ChatGPT↔AUREN MCP integration on the current account. Interim path: owner-controlled HTTPS read-only relay/export or a mobile-friendly dashboard; revisit custom MCP only if the account/workspace becomes eligible. No connector or remote action was configured in this audit.

### Source records checked 2026-12-04

- https://github.com/xwtk/hmg_nemesis/releases/latest
- https://github.com/xwtk/hmg_nemesis/blob/main/README.md
- https://github.com/Open-HMG/HMG-API/releases
- https://github.com/Open-HMG/HMG-API/blob/main/README.md
- https://github.com/StopDragon/korea-projection/releases
- https://github.com/StopDragon/korea-projection/issues/522
- https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt

No vehicle settings, firmware, root state, wiring, account permissions, credentials or API state were changed.


## 9. 2026-12-04 CI failure RCA and recovery evidence

A review of the GitHub notification stream found repeated Ioniq 6 offline-integration failures. The exact failed run 47047810018 was inspected rather than treated as a vehicle failure.

### Failure classification

- Failed run: 47047810018, commit 73a77bb6204bd5da88fe90973c0a453053461cb4, workflow Ioniq 6 offline integration tests.
- Failure point: tests/test-release-drift-format.sh line 4 could not source scripts/release-drift-format.sh.
- Root cause: the test's repository-root calculation contained an escaped Bash parameter expansion for BASH_SOURCE, so the expression was treated literally and resolved the parent workspace instead of the repository root.
- This was a test-harness path-resolution defect. It was not evidence of a head-unit failure, CAN failure, vehicle compatibility failure, or live API failure.
- The negative run remains preserved; it is not reclassified as a pass.

### Subsequent successful receipts

- Run 47047832827, head 22d674a1f111e45250073bfe7112a0b3f81d774c: SUCCESS. The release formatter regression passed; generated audit reported 1,125 files / 68,254,258 bytes; synthetic Ioniq 6 suite reported 78 passed, 0 failed, 1 skipped.
- Run 47047880281: import job and dependent verify-import job both SUCCESS. Six pinned upstream snapshots were imported and their SHA-256 manifests verified; the dependent job checked out the committed main tree and reran the formatter and synthetic integration suite (78 passed, 0 failed, 1 skipped).
- The one skipped assertion is the private stock-hash check because the exact owner's Korean head-unit stock image was not supplied. It remains NOT_RUN, not PASS.
- These successful runs close the specific formatter-test harness failure and verify repository import integrity / synthetic behavior. They do not validate physical Korean CEEV 260902 compatibility, the private app_process hash, wireless projection, live vehicle data, or vehicle actuation.

Sources:
- https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/47047810018
- https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/47047832827
- https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/47047880281
- https://github.com/gmodrasa7-rgb/Ioniq6-AG/blob/main/IMPORT_AUDIT/VERIFICATION_RUNS.md


## 10. 2026-12-07 upstream release delta — NEMESIS 1.17.3

This append-only update supersedes the 2026-12-04 statement that NEMESIS 1.17.2 was the latest published release. It does not change the physical-install HOLD.

### Verified release state

- **NEMESIS v1.17.3** was published on 2026-12-07. The release includes the 1.17.2 line and adds a faster package store, shortcut drawer, warning for packages that bypass LivePatch, LivePatch support for packs built on other versions, and Windows porter changes.
- **HMG-API v1.1.0** remains the latest stable release in its Releases page. Its release notes explicitly say it is the last HMG-API release checked with NEMESIS; that on-car check used NEMESIS 1.17.1. The HMG-API project states that it is separating from NEMESIS and that later NEMESIS releases have not been checked with HMG-API 1.1.0.
- **Korea Projection v1.8.2** remains the latest published release. It requires NEMESIS 1.17.2 or later and HMG-API 1.1.0 or later, but its published on-car verification lists Niro, K8, Sorento and Staria—not this exact Korean CEEV Ioniq 6. Its release notes instruct users to update HMG-API without separately updating the bundled Korea-specific wireless mod.
- **Exact-car HMG-API evidence remains limited:** issue #374 reports CEEV.KOR.0000.V039.001.260902 on HMG-API 1.1.0-rc.8 with 393/393 probe points and state probed (hooks on). This is a real exact-product probe report, not proof that the owner's current binary hash is accepted, not a maintainer-verified stock map, and not a regression test of NEMESIS 1.17.3 + HMG-API 1.1.0 + Korea Projection 1.8.2.
- Korea Projection issue #522 remains open and labels the exact CEEV variant as testing. It is the controlling exact-variant status source; the release's general requirements do not override that.

### Corrected compatibility decision

| Component combination | Evidence | Decision |
|---|---|---|
| NEMESIS 1.17.3 alone | Published release verified; exact vehicle-side installation not tested | Do not update the vehicle as an experiment |
| NEMESIS 1.17.3 + HMG-API 1.1.0 | HMG-API 1.1.0 was last checked with NEMESIS 1.17.1; later NEMESIS compatibility not established by that release | HOLD |
| NEMESIS 1.17.3 + HMG-API 1.1.0 + Korea Projection 1.8.2 | Korea Projection's stated minimums are met, but exact CEEV end-to-end proof is absent and HMG-API/NEMESIS separation warning remains | HOLD |
| CEEV KOR 260902 HMG-API map | rc.8 393/393 probed (hooks on) report | Evidence of probe coverage only; no stock-hash or full-stack promotion |

### Next safe action

Continue with off-car source inspection and the official Hyundai Developers read-only API path. Do not perform firmware/root/mod updates, force unknown app_process, bypass installer checks, or transmit vehicle CAN commands. The owner has not supplied the exact stock image/hash or a tested recovery path, and no exact-stack end-to-end report has been found.

### Sources checked 2026-12-07

- NEMESIS v1.17.3 release: https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.3
- HMG-API v1.1.0 release and compatibility note: https://github.com/Open-HMG/HMG-API/releases/tag/v1.1.0
- HMG-API current project README / separation notice: https://github.com/Open-HMG/HMG-API
- Korea Projection v1.8.2 release: https://github.com/StopDragon/korea-projection/releases/tag/v1.8.2
- Exact CEEV KOR 260902 probe report: https://github.com/Open-HMG/HMG-API/issues/374
- Exact CEEV Korea Projection tracker: https://github.com/StopDragon/korea-projection/issues/522

No vehicle settings, firmware, root state, wiring, credentials, account permissions, or vehicle API state were changed.


## 11. 2026-12-07 exact Korean Ioniq 6 installation failure — new safety evidence

A new upstream issue materially changes the risk assessment for the owner's exact software family.

- NEMESIS issue #172 was opened 2026-12-07 for a Korean domestic Hyundai Ioniq 6, model CE1AE.S5BMC.KR, software CEEV.KOR.S5W_M.V039.001.260902, NEMESIS 1.17.2, Option 2 USB update-package installation.
- The report says the USB is recognized and the stock head unit boots normally, but the NEMESIS installation interface never appears. The reporter tried multiple USB drives and both FAT32 and exFAT, with repeated attempts. The issue had zero maintainer comments at the time of this audit.
- NEMESIS issue #156, opened 2026-12-05 for a US 2024 Ioniq 6 on 260903, reports a separate Option 2 re-entry problem after the owner declined the initial installer prompt. Subsequent retries did not re-show the prompt. This is a different regional software build, so it is corroborating failure-mode evidence, not an exact Korean reproduction.
- NEMESIS 1.17.3 was released on 2026-12-07, but its release notes do not claim a fix for issue #172's Korean 260902 Option 2 entry failure. Do not infer that a version update resolves the issue.
- The #172 software string matches the Korean CEEV KOR 260902 software family in the earlier HMG-API #374 probe report. That does not prove the two cars have identical model sub-variant, MICOM, stock binary, or installer state.

### Updated decision

**Option 2 installation on the owner's Korean CEEV KOR 260902 remains HOLD.** Do not try alternate package version strings, modified packages, forced installation, factory/dealer resets, or undocumented engineering-mode steps. Those are unverified workarounds and could damage recovery state. Wait for a maintainer-confirmed diagnosis and a documented fix with a tested recovery route for this exact Korean build.

The new issue does not establish that NEMESIS is universally incompatible with Korean Ioniq 6 vehicles. It establishes an unresolved, directly relevant failure report that must be included in risk assessment.

### Sources checked 2026-12-07

- Exact Korean CEEV KOR 260902 Option 2 failure, NEMESIS 1.17.2: https://github.com/xwtk/hmg_nemesis/issues/172
- Ioniq 6 Option 2 re-entry failure after declined prompt (US 260903): https://github.com/xwtk/hmg_nemesis/issues/156
- NEMESIS v1.17.3 release notes: https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.3

No vehicle-side action, package modification, reset, firmware/root change, or API request was performed.


## 12. 2026-12-07 exact build cross-check and issue status

- NEMESIS issue #172 is still **open** and has **zero maintainer comments** in the GitHub API at this audit check. Its body identifies the Korean domestic CE1AE.S5BMC.KR / Standard Gen5W car and exact software `CEEV.KOR.S5W_M.V039.001.260902`; it additionally lists firmware `CEEV.KOR.302.260318.MICOM.D`, navigation app `STD5W.KOR.HMC.260901.19dc335`, map `KOR.19.47.63.000.511.0`, and vehicle system `23.7.2`. The report documents multiple USB attempts and a normal stock boot without the NEMESIS installer appearing.
- Hyundai's official Korean infotainment software index independently lists the Ioniq 6 Standard Gen5W entry as `CEEV.KOR.S5W_M.V039.001.260902`, map `KOR.19.47.63.000.511.0`, model `CE1AE.S5BMC.KR`, update listing 2026.10. This confirms that the issue's software/model tuple is an officially listed Korean Ioniq 6 software family; it does not prove the owner's own installed binary or MICOM hash.
- NEMESIS v1.17.3 is now the latest published release. Its release asset is published, but the release notes do not identify a fix for issue #172. Release freshness is not compatibility evidence.
- Korea Projection #522 remains open; its current body still describes the CEEV vehicle family as under test. Its v1.8.2 minimum-version statements do not override the unresolved exact-build NEMESIS installer failure or HMG-API's separate compatibility warning.

### Status decision

Keep physical installation, firmware changes, root changes, and experimental USB package attempts at **HOLD**. Re-open only after maintainers publish a specific diagnosis/fix for #172, the exact vehicle tuple is explicitly covered, and a tested recovery path is documented. No additional vehicle operation is authorized by this research update.

### Additional sources

- Hyundai official infotainment software index: https://update.hyundai.com/KR/KO/updateNoticeView/GVgVE4
- NEMESIS #172 live issue state and exact configuration: https://github.com/xwtk/hmg_nemesis/issues/172
- NEMESIS v1.17.3 release and published assets: https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.3
- Korea Projection exact CEEV tracker: https://github.com/StopDragon/korea-projection/issues/522
