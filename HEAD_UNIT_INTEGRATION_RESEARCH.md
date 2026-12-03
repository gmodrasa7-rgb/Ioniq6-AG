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
