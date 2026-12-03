# Head-unit Integration Research — NEMESIS / HMG-API

Research date: 2026-12-03
Vehicle: Hyundai Ioniq 6, Korea
Owner-supplied head-unit software: CEEV.KOR.S5W_M.V039.001.260902
Scope: compatibility evidence and safe integration strategy; no installation or vehicle modification performed.

## Executive finding

NEMESIS is relevant because the supplied firmware identifies a Gen5W S5W_M head unit. NEMESIS provides privileged/root execution on compatible Gen5W head units; it is not a vehicle telemetry API and does not itself connect ChatGPT to Bluelink.

HMG-API is the more relevant extension layer for head-unit features: it provides a mod manager, runtime hooks, per-mod settings/logs, and restoration of files changed by a mod. Its current upstream project is separating from NEMESIS and is moving toward a standalone manager. Do not treat the two as a safe combined stack.

## Exact compatibility evidence

### NEMESIS
Upstream compatibility requirements state:
- Android-based Gen5W head unit.
- Software version contains S5W_M in General Settings > SW Info.
- Recent S5W_M firmware; 250818 or later is stated as confirmed to work.

The owner-supplied CEEV.KOR.S5W_M.V039.001.260902 matches the S5W_M naming and is later than 250818. This establishes a plausible platform match, not a tested Ioniq 6 Korea installation result.

### HMG-API
Current upstream documentation describes HMG-API as a Gen5W head-unit mod manager. The current hook-point catalogue includes an Ioniq 6 KOR 260902 map with 335 of 393 hook points mapped by HMG-API's mapper. The catalogue status is mapping-derived, not a physical-car verification.

The current upstream README's checked-on-car Ioniq 6 rows are Canada 260206 and USA 260903. Korea Ioniq 6 260902 is not listed as checked on a car. Therefore:
- Exact Korean firmware mapping exists.
- Physical Korean Ioniq 6 operation remains unverified.
- No individual mod should be assumed compatible solely because a map exists.

## Critical upstream safety change: do not co-install blindly

On 2026-11-28, HMG-API maintainers announced that HMG-API is separating from NEMESIS and that having both installed will soon no longer be supported. The reason is shared ownership of Android startup files, especially /system/bin/app_process.

The maintainers documented real head units that failed to start Android when NEMESIS 1.17 and HMG-API interacted. HMG-API issue #397 warns that uninstalling older HMG-API while NEMESIS 1.17 is installed can leave Android unable to start. HMG-API 1.1.0-rc.10 contains fixes, but this does not make every old/new combination safe.

Required policy:
- Do not install, update, remove, or mix NEMESIS and HMG-API on the owner's vehicle as an exploratory test.
- Do not use NEMESIS 1.17 with older HMG-API builds.
- Do not assume the current vendor snapshots in this repository are current upstream releases; they are pinned historical source snapshots.
- Prefer a future stable standalone HMG-API path only after maintainers publish a supported recovery path, exact Korean Ioniq 6 support status, and the target release has been validated.
- No bootloader, modem, MICOM, or cross-model firmware flashing.

## Recommended use in Ioniq6-AG

Use these projects as research and development inputs, not as an installation instruction:

1. NEMESIS: study the Gen5W root/installer/recovery mechanisms and package format. Keep it separate from the data bridge.
2. HMG-API: use its hook catalogue and mod API as the primary architecture for possible head-unit extensions. Require exact product/firmware allowlists and stock-byte rollback.
3. Individual mods: review each source, license, hook dependencies, exact vehicle coverage, install/uninstall behavior, and tests independently. Do not bulk-install a mod catalogue.
4. Hyundai Developers: retain as the official cloud data path for Bluelink vehicle telemetry and consent. It is distinct from head-unit root/modding.
5. ChatGPT/AUREN bridge: consume only explicitly exposed, owner-authorized read-only data first. Head-unit hooks are not a substitute for secure OAuth, backend authorization, or an MCP connection.

## Verification gates before any physical-car change

- G1: confirm head-unit product code and exact firmware from the car's System Information screen; do not rely only on a typed firmware string.
- G2: compare the exact product/region/firmware against current upstream compatibility tables and release notes.
- G3: obtain written/current maintainer guidance for Korea Ioniq 6 260902 and the chosen standalone install path.
- G4: verify a tested recovery route that does not depend on Android booting; identify the exact recovery media and owner steps.
- G5: verify stock backup, hashes, install preflight, rollback, and uninstall against the exact firmware.
- G6: run all available off-car tests and review CI receipts for the exact release.
- G7: only after all gates pass, owner explicitly decides whether to proceed. No installation is authorized by this research note.

## Evidence and source links

- NEMESIS upstream: https://github.com/xwtk/hmg_nemesis
- HMG-API upstream: https://github.com/Open-HMG/HMG-API
- HMG-API hook points: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- HMG-API release notes: https://github.com/Open-HMG/HMG-API/releases
- HMG-API separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API issue #397: https://github.com/Open-HMG/HMG-API/issues/397
- Hyundai Korea software version list: https://update.hyundai.com/KR/KO/updateNoticeView/software-version

## Status

- Research: COMPLETE for the cited public sources reviewed on 2026-12-03.
- Firmware family match to NEMESIS prerequisites: PLAUSIBLE; exact vehicle installation not verified.
- HMG-API Korean Ioniq 6 hook map: PRESENT (335/393 mapped).
- Physical Korean Ioniq 6 validation: NOT VERIFIED.
- Safe NEMESIS + HMG-API combined installation: NOT APPROVED; upstream separation and boot failure history make blind co-installation unacceptable.
- Vehicle-side change: NOT PERFORMED.


## 2026-12-03 upstream re-audit — critical corrections

This addendum supersedes any earlier implication that a hook map or a passing offline suite is enough to install.

### HMG-API current release and separation

- The latest stable HMG-API release found is 1.1.0 (2026-11-28), built from rc.10. It is explicitly the last release checked with NEMESIS; later HMG-API releases will not be checked against NEMESIS, and NEMESIS releases after 1.17.1 were not checked with it.
- The HMG-API maintainers' 2.0 checklist (opened 2026-12-01) says HMG-API 2.0 is the release that removes the NEMESIS dependency. Its release gate includes a tested, non-Android recovery path and tested guided migration. The checklist is still open/incomplete; do not treat 2.0 or its migration/recovery path as released.
- PR #464 (opened 2026-12-01) adds installer map-check and Car Report generation for unverified maps. It targets release/2.0, remains open, and its test evidence is off-car only. A test build is not a production release or a recommendation to install on this owner's vehicle.
- A test build named test-install-map-check-1 was published as a test build only, not a release; the PR later states a newer test build would follow. Do not install test builds merely to generate a report.

### Exact Korean Ioniq 6 map and stock-binary boundary

- Current upstream hook-point catalogue: Hyundai Ioniq 6 KOR 260902 = 335/393 points, status "mapped on cars by HMG-API's own mapper", not "checked on a car".
- The older CHANGELOG's 333/351 figure is the map when first created from a 1.0.2 Car Report. The current 335/393 figure is the newer catalogue count. These are different catalogue generations, not evidence of two different cars.
- Current install/common/stock.txt explicitly says KMC and ECOHMC KOR 260902 were checked for stock app_process, but HMC KOR 260902 and ECOKMC KOR 260902 were not checked. The installer must refuse an unrecognised app_process without changing anything; never bypass this gate.
- The owner-supplied string CEEV.KOR.S5W_M.V039.001.260902 identifies the model/region/software family, but does not by itself prove whether the vehicle's installed system image matches a stock.txt-accepted binary. The actual Car Report and installer result are required. No owner-side binary hash has been obtained.
- HMG-API 2.0 checklist records a further protection rule: an unverified map may run only where the stock files match; a failed on-car verify-map must disable it. PR #464's described behavior remains under review and off-car testing at the time checked.

### NEMESIS current release

- GitHub Releases lists NEMESIS 1.17.2 as Latest (2026-11-28). The 1.17.3 section in the main README is a changelog section, not proof that 1.17.3 is a published release.
- NEMESIS 1.17.2 improves LivePatch handling of app_process and emergency USB behavior, but does not resolve the upstream project governance/ownership conflict or establish compatibility with this Korean Ioniq 6.
- NEMESIS 1.17+ and HMG-API 1.1.0 are not a recommended new combined installation path: HMG-API 1.1.0 is the last release checked with NEMESIS; maintainers are preparing a standalone 2.0 path.

### Updated decision and executable next step

Decision: NO INSTALL / NO UPDATE / NO UNINSTALL / NO FORCE on this car at present.

Safe next step is evidence collection without changing the vehicle:
1. Owner confirms the exact product code and firmware from the head unit's System Information screen (photo may be redacted for VIN/account/serial).
2. Wait for HMG-API 2.0 stable release and the maintainers' documented standalone recovery path, or obtain a maintainer-confirmed procedure for this exact Korean Ioniq 6 build.
3. Require a published on-car report for the exact CEEV.KOR.S5W_M.V039.001.260902 image, including stock-file identity, app_process identity, map verification, and boot/recovery result.
4. Require official release assets/checksums, reviewed code, green required CI, and a demonstrated non-Android recovery method before considering installation.
5. If a future installer refuses an unknown app_process or map, stop and submit only a redacted Car Report to upstream after the owner explicitly approves external disclosure. Never force through.

### Current status (re-audited)

- NEMESIS platform prerequisite match: plausible (S5W_M and recent firmware), not vehicle-validated.
- HMG-API hook map: present, 335/393, mapper-derived, not checked on a Korean Ioniq 6.
- app_process stock image match: unknown for this vehicle; upstream explicitly lists HMC KOR 260902 and ECOKMC KOR 260902 as not checked.
- HMG-API standalone 2.0 and tested recovery: not released/verified in the reviewed checklist.
- Vehicle install, Car Report, physical test, and recovery test: not performed.
- ChatGPT live bridge: separate project; still blocked by owner Hyundai project/OAuth, backend deployment, and account/client eligibility.


## Read-only HMG-API telemetry bridge — feasible design, not yet implemented

Upstream mod documentation provides a native read interface:
- A mod declares `"vehicle": {"read": [...]}`.
- The mod or its service reads through `hmgapid vehicle <name>` or the Java client API.
- Reads are shared and cached briefly; values are obtained through named methods mapped for each car.
- Candidate values documented upstream include `gear.park`, `speed`, `moving`, `hv.soc`, `hv.health`, `hv.ready`, `charging`, `odometer`, `outside_temp`, `doors.closed`, and 12V battery status. Availability and correctness on this exact Korean Ioniq 6 are NOT established by the generic list.

Proposed phases after a stable standalone HMG-API 2.0 and exact-car validation:
1. Build a read-only mod with a minimal allowlist (initially gear/P state, speed, odometer, HV SOC/charging only if the map exposes them).
2. Add timestamp, source, units, freshness, null/error reason, and per-field validation. Never silently reuse stale values.
3. Keep the head-unit service local by default. If remote export is later needed, use a separate owner-controlled HTTPS bridge with pinned destination, TLS, narrow schema, rate limit, explicit opt-in, and no inbound command channel.
4. ChatGPT receives only normalized, redacted data via a separately authorized MCP/dashboard route. No Hyundai credentials, tokens, VIN, exact location, or trip history are sent to the head unit mod or public repository.
5. No write commands in the first release.

Important limitation: upstream `docs/vehicle-commands.md` says its command set was built and fake-car guard-tested off-car, but none of those commands had been sent from HMG-API on a real car at the time of review. Do not enable remote climate, charge door, seat, steering-wheel, conditioning, ambient-light or guide-line commands from this project until each is independently reviewed and physically tested on this exact car.

## Direct upstream evidence links

- HMG-API hook map: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- HMG-API stock app_process allowlist: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- HMG-API vehicle readings/mod interface: https://github.com/Open-HMG/HMG-API/blob/main/docs/mod-reference.md
- HMG-API vehicle command review: https://github.com/Open-HMG/HMG-API/blob/main/docs/vehicle-commands.md
- HMG-API 2.0 standalone/safety checklist: https://github.com/Open-HMG/HMG-API/issues/468
- HMG-API unverified-map install/Car Report PR: https://github.com/Open-HMG/HMG-API/pull/464
- HMG-API release 1.1.0: https://github.com/Open-HMG/HMG-API/releases/tag/v1.1.0
- NEMESIS latest release 1.17.2: https://github.com/xwtk/hmg_nemesis/releases/tag/v1.17.2
- HMG-API/NEMESIS separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444


## 2026-12-03 second upstream delta audit — 2.0 work is progressing, still not car-validated

This section records newly visible upstream work after the earlier audit. It does not change the NO-INSTALL decision.

### HMG-API 2.0 safety work now visible

The live #468 checklist and open PR descriptions show additional implementation work, but these items are still not a released, on-car-verified migration:

- #480 — block a new HMG-API install on a unit where NEMESIS is installed, before any system change. It deliberately permits repair/update of an already co-installed HMG-API installation because that can be needed to recover an older unsafe state. Its test evidence is explicitly off-car only; the guided migration path is not yet built.
- #479 — make a NEMESIS wipe preserve HMG-API and its mods, and restore boot steps even if `install-recovery.sh` was removed. Its fake-NEMESIS and related tests are off-car only; the required real-car test is still outstanding.
- #478 — serialize install/uninstall operations with a lock and remove the USB route that also offers the NEMESIS package. Tests are off-car only; the power-cut recovery scenario is not fully demonstrated.
- #464 — add map verification and Car Report generation for unverified maps. The PR explicitly says its latest test evidence is off-car and it still needs real-car confirmation of install duration, tile appearance and post-restart behavior.
- #491 — a newer installer recovery fix addresses incomplete installs caused by LivePatch remount failures, including restoring incomplete runtime files and preserving NEMESIS's zygote script. The PR reports extensive off-car checks but says it has not yet been validated on a car.

These are useful engineering improvements, not permission to install a test build. In particular, #480's guard is not a migration tool, and #479's wipe path is not yet a proven recovery route for this vehicle.

### Stock app_process evidence — refined interpretation

The current upstream `install/common/stock.txt` has one shared Gen5W stock app_process MD5:
`33f798115689d1859e8d2159dc88e7dc`.

The comment says this binary was checked for KMC and ECOHMC KOR 260902, among other listed builds. It explicitly says HMC KOR 260902 and ECOKMC KOR 260902 have not been checked. The owner's displayed software string `CEEV.KOR.S5W_M.V039.001.260902` does not identify which of those internal product/system-image variants is installed, nor provide the actual binary hash. Therefore the stock-binary gate remains UNKNOWN for this vehicle. Do not infer acceptance from the shared filename, the CEEV string, or the hook map.

### Map status remains distinct from vehicle validation

The live `docs/hook-points.md` still lists Hyundai Ioniq 6 KOR 260902 as 335/393 mapped by HMG-API's own mapper. It is not marked checked on a car. The HMG-API README's checked-on-car Ioniq 6 rows remain Canada 260206 and USA 260903. The Korean 260902 map therefore cannot be promoted to verified status.

### Direct integration route that avoids head-unit modification

Hyundai Developers' official documentation describes connected-car APIs for vehicle specification, driving, odometer/range, current vehicle status and driving habits. This is a separate cloud API path and does not require NEMESIS or HMG-API. It requires a developer project, an authorized connected-car account/vehicle link and the owner's consent; some API features may still be in development. The official pages currently describe free development API usage, while commercial use is subject to review and possible fee discussion.

For this owner, the least risky integration order is:
1. Explore the official Hyundai Developers data API first, with read-only scope and explicit owner consent.
2. Keep credentials and OAuth tokens in a private backend secret store; never put them in this repository, a prompt, or a head-unit mod.
3. Normalize only the minimum fields needed (for example odometer, range and status), with timestamp, unit, freshness and error state.
4. Build an owner-controlled HTTPS relay/MCP endpoint only after the official API authorization path works.
5. Do not claim direct ChatGPT custom-MCP connectivity on the current Free account. OpenAI's current Help Center says full custom MCP is available to Business and Enterprise/Edu on web; Pro has read/fetch only. Custom MCP setup is web-only, not mobile. A separate dashboard/export workflow is therefore the realistic interim path on this account.

### Updated decision

- NEMESIS/HMG-API physical installation: **NO-GO**.
- HMG-API 2.0 test builds / PR builds: **NO-GO on the owner's car**.
- Head-unit mod state: owner confirmed NEMESIS and HMG-API are not installed; no installation was performed.
- Hyundai Developers API: **preferred research/implementation route**, pending owner-side project registration, vehicle authorization and consent.
- ChatGPT live custom MCP: **not available as a full two-way custom MCP connection on the current Free plan**, based on current OpenAI Help Center eligibility.
- Telemetry writes/vehicle commands: **excluded** from the first integration.

### New evidence links

- HMG-API 2.0 checklist: https://github.com/Open-HMG/HMG-API/issues/468
- HMG-API install guard PR #480: https://github.com/Open-HMG/HMG-API/pull/480
- HMG-API NEMESIS wipe preservation PR #479: https://github.com/Open-HMG/HMG-API/pull/479
- HMG-API install/uninstall lock PR #478: https://github.com/Open-HMG/HMG-API/pull/478
- HMG-API map-check / Car Report PR #464: https://github.com/Open-HMG/HMG-API/pull/464
- HMG-API LivePatch incomplete-install recovery PR #491: https://github.com/Open-HMG/HMG-API/pull/491
- Current stock app_process list: https://github.com/Open-HMG/HMG-API/blob/main/install/common/stock.txt
- Current hook-point catalogue: https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- Hyundai Developers overview: https://developers.hyundai.com/web/v1/hyundai/guide_developers
- Hyundai Developers data API: https://developers.hyundai.com/web/v1/hyundai/data_api
- OpenAI custom MCP eligibility and mobile limitation: https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt



## Owner's requested end-to-end vehicle use (2026-12-03)

The owner wants actual Ioniq 6 data collection, analysis and control. The official Hyundai Developers API is the first path because it can activate an owner's real connected vehicle in a development project and exposes documented vehicle data APIs after OAuth and explicit third-party consent. Public documentation found in this audit does not establish a third-party remote-command API. Consumer Bluelink remote climate/charging controls are documented, but those app functions must not be confused with developer API access. Full phased design, data contract, safety gates and evidence are in [VEHICLE_DATA_CONTROL_INTEGRATION.md](VEHICLE_DATA_CONTROL_INTEGRATION.md).

Live connection and actual vehicle command status remain NOT RUN. The owner must complete Hyundai's official account/project/vehicle-consent steps; credentials and tokens must never be posted to GitHub or chat.


## 2026-12-03 IVS-0R correction — exact CEEV KOR on-car probe found

This section supersedes the earlier broad statement that no physical Korean Ioniq 6 report existed. The new evidence does not change the no-install decision.

- HMG-API issue #374 reports the exact product `CEEV.KOR.0000.V039.001.260902` on HMG-API 1.1.0-rc.8, build `939484e`, with status `probed (hooks on)`, 393 found / 0 not found. It was closed as a duplicate of #310; its JSON was attached in a comment.
- HMG-API issue #310 contains the earlier 1.0.2 report (338 found / 5 not found). The maintainer said the 18 stock files in that report matched the `hyundai/ceev/kor/260902` map and that rc.5 had the newer map.
- The 393/393 probe is genuine exact-product physical-car evidence. It is not automatically a maintainer-verified stock-derived map, a current 1.1.0 report, a stock `app_process` hash match, or proof that all mods work.
- The current mapper-derived 335/393 catalogue count and the separate 393/393 on-car probe result are different evidence types. Preserve both; do not overwrite one with the other.
- Korea Projection's README lists 2023 CEEV Ioniq 6 as supported, but its exact CEEV tracker #522 is still open and includes intermittent wireless CarPlay, missing Wi-Fi/dongle dependency, and HUD/TBT reports. Do not treat the support label as a guarantee of stable operation on every CEEV unit.
- Korea Projection 1.8.2 is the latest stable release found (2026-11-30). It bundles its Korea-specific wireless mod; its release notes say to update HMG-API only and not separately update the wireless mod.
- HMG-API 2.0 remains an incomplete checklist, not a stable release. The maintainers' separation plan and missing tested non-Android recovery remain the controlling safety boundary.
- opendbc maps Ioniq 6 HDA II to `hyundai_p` and non-HDA II to `hyundai_l`; exact trim/HDA II and physical connector must be checked before selecting a harness.

Full source-by-source audit and corrected decision matrix: [IVS0R_UPSTREAM_DELTA_AUDIT_2026-12-03.md](IVS0R_UPSTREAM_DELTA_AUDIT_2026-12-03.md).

Sources: https://github.com/Open-HMG/HMG-API/issues/310 ; https://github.com/Open-HMG/HMG-API/issues/374 ; https://github.com/StopDragon/korea-projection/issues/522 ; https://github.com/StopDragon/korea-projection/releases/tag/v1.8.2 ; https://github.com/Open-HMG/HMG-API/issues/468 ; https://github.com/commaai/opendbc/blob/master/opendbc/car/hyundai/values.py
