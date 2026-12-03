# Ioniq 6 + NEMESIS 병행 조사 및 안전 실행 계획 (2026-12-03)

## 사용자 차량 기준
- Head unit software string: CEEV.KOR.S5W_M.V039.001.260902
- NEMESIS 설치 여부: 사용자 확인상 미설치
- HMG-API 설치 여부: 사용자 확인상 미설치
- Hyundai Developers 프로젝트/차량 API 활성화: 사용자 확인상 완료
- 목표: 공식 Hyundai Developers API 데이터 수집과 NEMESIS 헤드유닛 확장 연구를 병행하되, 서로 독립된 경로로 관리

## 1. NEMESIS 호환성 판정
공식 NEMESIS 문서는 Android 기반 Gen5W HU에서 SW Info에 S5W_M이 포함되어야 하며, S5W_L은 지원하지 않는다고 명시한다. 펌웨어 250818 이상은 동작 확인된 범위로 안내한다.
사용자의 문자열은 S5W_M 및 260902를 포함하므로 일반적인 사전 조건은 만족하는 것으로 보인다.
그러나 이것은 정확한 한국형 Ioniq 6 CEEV.KOR.S5W_M.V039.001.260902에서의 실차 검증을 뜻하지 않는다. 모델·시장·빌드별 설치 성공 증거가 따로 필요하다.

## 2. 현재 NEMESIS 릴리스/위험
- 공식 저장소 README에서 1.17.2 changelog를 확인: LivePatch app_process replacement의 저장 순서와 전원 차단 안전성 개선, Android 중단 시 USB emergency script 인식 개선.
- NEMESIS 1.17부터 /system/bin/app_process를 부팅 때 자체 스크립트로 대체한다.
- Open-HMG Discussion #444 (2026-11-28)에서 HMG-API 개발진은 두 도구가 같은 핵심 부팅 파일을 관리하는 충돌로 실제 차량 최소 2대의 Android 부팅 실패를 보고했고, NEMESIS/HMG-API를 장기적으로 분리하겠다고 발표했다.
- HMG-API 1.1.0-rc.10의 관련 수정도 아직 오프카 테스트로만 표시된 부분이 있다. 따라서 사용자의 현재 미설치 상태에서는 HMG-API를 선행 설치하지 않는다.
- 현재 NEMESIS만 설치하는 것이 상대적으로 단순한 선택이지만, 한국형 Ioniq 6 260902에 대한 정확한 실차 검증과 복구 경로가 확보되기 전에는 설치하지 않는다.

## 3. 설치 전 필수 확인 게이트
G1. 차량 SW Info 전체 화면과 모델/연식/시장 식별을 사용자 제공 자료로 확인. VIN 등 식별자는 공유하지 않음.
G2. NEMESIS 공식 Release 1.17.2 asset 및 checksum/서명 확인.
G3. 공식 설치 문서의 USB 포맷, OTA/비OTA 경로, 차량별 전제조건 확인.
G4. 동일 빌드 또는 매우 가까운 한국형 Ioniq 6에서 성공·실패 사례를 별도 탐색.
G5. emergency recovery가 실제로 사용자의 헤드유닛에서 작동하는지 검증된 증거 확보. 문서상 emergency USB 지원만으로 복구 가능성을 단정하지 않음.
G6. 12V 전원 안정성, 주차 상태, 충분한 시간, 설치 중 USB/전원 조작 금지 등 제조사/프로젝트 안전조건 확인.
G7. 모든 게이트 통과 전 설치 파일 복사·USB 삽입·설치 실행 금지.

## 4. HMG-API와의 관계
- 사용자 차량에는 현재 둘 다 설치되지 않았다고 확인됨.
- NEMESIS 설치를 진행하더라도 HMG-API를 동시에 설치하지 않는다.
- 두 프로젝트의 향후 분리 계획 및 복구 경로가 실차 검증되기 전 병행 설치 금지.
- Hyundai Developers API는 차량 헤드유닛 개조와 별개로 계속 진행한다.

## 5. 기능 활용 방향
NEMESIS는 헤드유닛에서 root 명령/패키지/서비스를 실행하는 시스템 확장 도구다. Hyundai Developers API의 Bluelink 계정 데이터 조회와 동일한 기능이 아니다.
- Hyundai Developers: 주행가능거리, 누적거리, 충전상태 등 승인된 API 데이터 수집
- NEMESIS: 헤드유닛의 로컬 앱/시스템 확장 및 연구
- 차량 제어: API 명세, 안전성, 권한, 실차 검증이 모두 확인되기 전 구현/실행하지 않는다.
- AUREN: 두 경로의 데이터·로그·근거를 분리 저장하고 IVS-0R로 검증한다.

## 6. 현재 판정
- General S5W_M / firmware threshold: 조건상 유망
- Exact Korean Ioniq 6 260902 compatibility: INDETERMINATE
- NEMESIS 1.17.2 install safety on this exact vehicle: NOT VERIFIED
- HMG-API co-install: HOLD / DO NOT INSTALL
- NEMESIS install execution: HOLD pending G1-G7
- Hyundai Developers API path: continue independently, read-only

## Official sources
- NEMESIS repository and README: https://github.com/xwtk/hmg_nemesis
- NEMESIS releases: https://github.com/xwtk/hmg_nemesis/releases
- NEMESIS service compatibility guide: https://xwtk.cloud/services/nemesis/
- HMG-API separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API critical issue #397: https://github.com/Open-HMG/HMG-API/issues/397
- HMG-API changelog: https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md


## 7. 2026-12-03 independent source re-check — important map-status correction

Freshly re-read upstream sources:
- NEMESIS README currently states Android Gen5W + S5W_M, and S5W_M firmware 250818 or later has been confirmed to work generally. It documents two installation paths: OTA update and a non-OTA path. This general compatibility statement is not an exact-car certification.
- NEMESIS README changelog currently shows 1.17.2 as latest documented release. 1.17.2 improves the order of writing app_process.real before installing the startup wrapper and adds USB emergency-script mounting when Android is down. This is a mitigation, not a guarantee that every bricked or incompatible head unit can be recovered.
- NEMESIS installation guidance says the OTA path needs a computer to download/prepare the USB payload. The non-OTA method also requires preparing a USB package. Smartphone-only operation does not remove the need for physical USB media and a supported installation procedure.
- HMG-API current hook-points table uses 393 as the denominator, not 351. The Korean Ioniq 6 KOR 260902 map is 335/393 and explicitly marked "mapped on cars by HMG-API's own mapper", not "checked on a car".
- HMG-API changelog separately records that the Korean Ioniq 6 map was initially created from a 1.0.2 Car Report with 333/351 points. That historical count must not be confused with the current 335/393 table.
- HMG-API changelog's recent section says the map remains mapped-by-own-mapper; no direct physical-car check for this exact Korean Ioniq 6 build is evidenced by the reviewed source.
- In contrast, Ioniq 6 Canada 260206 and USA 260903 are marked checked on a car. They are different builds/markets and cannot establish compatibility for this vehicle.

## 8. Updated decisions / blockers

1. Exact NEMESIS compatibility for CEEV.KOR.S5W_M.V039.001.260902: GENERAL PREREQUISITES MATCH; EXACT BUILD INSTALL SUCCESS NOT VERIFIED.
2. HMG-API hook map for CEEV.KOR.260902: 335/393 mapper-mapped; not equivalent to 335 validated on a physical vehicle. Do not treat it as proof that HMG-API is safe to install.
3. NEMESIS 1.17.2's emergency USB support is a recovery aid, not a verified recovery guarantee for this specific unit.
4. Do not co-install NEMESIS and HMG-API. The maintainers explicitly report at least two real head units that failed to start Android with the 1.17 interaction.
5. User's vehicle is not modified yet. The lowest-risk progress is to continue Hyundai Developers official data API separately while researching NEMESIS. No install should be attempted until exact-build compatibility and a recovery method are supported by evidence.
6. NEMESIS install requires access to a computer/USB preparation in its documented flows; a no-PC preference is not yet satisfied by an official smartphone-only installer. Do not claim smartphone-only NEMESIS installation is supported.
7. Do not request or publish VIN, Client Secret, access/refresh tokens, or full account screenshots in public issues.

## 9. Source links rechecked 2026-12-03
- NEMESIS README and 1.17.2 changelog: https://github.com/xwtk/hmg_nemesis
- NEMESIS install/uninstall guide: https://github.com/xwtk/hmg_nemesis/blob/main/04-Install-and-Uninstall.md
- HMG-API hook point map (393-point denominator): https://github.com/Open-HMG/HMG-API/blob/main/docs/hook-points.md
- HMG-API changelog (Korean Ioniq 6 333/351 historical Car Report): https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
- HMG-API separation / real Android boot failures: https://github.com/Open-HMG/HMG-API/discussions/444
- Hyundai Developers OAuth + consent + vehicle list + DTE example: https://developers.hyundai.com/web/v1/hyundai/guide_api
- Hyundai Developers console vehicle activation requirements: https://developers.hyundai.com/web/v1/hyundai/guide_console


## 10. 2026-12-03 source-code audit — version and architecture correction

This section supersedes stale version statements in sections 2, 7, 8, and 9 where they conflict. Earlier entries are retained as historical research records.

### 10.1 Current upstream version

- Current upstream README main branch exposes the 1.17.3 changelog. Earlier references to 1.17.2 as latest are stale.
- 1.17.3 includes Porter DEX-porting fixes, constructor/invoke-direct target checks, improved matching of numeric-constant comments, a fix for older pre-LivePatch package uninstall hooks, and routing privileged CLI work through the root daemon when invoked from adb shell.
- The exact latest release asset/tag should still be checked immediately before any installation; README changelog alone is not an immutable release artifact.

### 10.2 Confirmed program architecture from source/docs

- Manager: /system/app/NEMESIS.apk; UI for packages, services, settings, logs.
- Native CLI: /system/xbin/nemesis; package/service/log/wipe/root operations.
- Watchdog: started through /system/etc/install-recovery.sh and QuickBoot hook.
- Service manager: manages registered package services.
- USB Handler: locked package; reads NEMESIS.data from supported USB mount paths.
- Privileged channel: /dev/nemesis.sock and /data/nemesis/root.sock; documentation states Manager and other UIDs can request root CLI operations while /system is nosuid.
- Persistent data: /data/nemesis/ (package/service DB, logs, sockets, pidfiles); package trees under /data/nemesis/apps/.
- LivePatch engine: porter.jar / porter.out under /data/nemesis/livepatch/engine/.

### 10.3 LivePatch behavior and boundaries

- LivePatch is present in NEMESIS 1.17+.
- It keeps patched copies under /data and bind-mounts them over stock /system targets; removing a package unmounts its overlay so the stock file becomes visible again.
- It supports file replacements/additions, property changes before zygote, exec-based patches, and DEX patches.
- It checks stock inputs and expected outputs at boot; mismatch or damaged output prevents that target from being patched and queues repair.
- Multiple packages can form patch chains; conflicting method/property changes are refused.
- Safe mode is implemented by wrapping /system/bin/app_process. After repeated Android startup failures it can run stock instead.
- Important boundary: package hooks and legacy packages can still directly write /system. LivePatch rollback is not a universal undo for arbitrary root scripts or persistent settings changed outside LivePatch.

### 10.4 Porter 1.17.3 regression findings

- Upstream issue #142 demonstrated a silent bad DEX port in a synthetic test: an override could refer ambiguously to a target-only class, be translated to a different class, and call a constructor absent from the target; RefCheck reported no differing references.
- 1.17.3 changelog states constructor and invoke-direct calls are now checked on the target, and the related Porter unit test suite was added.
- This is a targeted fix, not proof that every possible DEX semantic error is impossible. Treat a successful port as a static compatibility result, not real-car functional validation.

### 10.5 Korean Ioniq 6 install evidence

- Exact vehicle software string remains CEEV.KOR.S5W_M.V039.001.260902.
- NEMESIS issue #82 is explicitly titled "When will NEMESIS support the ioniq 6?" and contains this exact software string. It is a support request, not a successful installation report.
- NEMESIS USB Option 2 documentation describes a stock extractor path that expects new_system_package_*.tar archives. Its development target is Gen5W/TCC803x, Android 4.4.2, with firmware family 260507 exercised in development.
- NEMESIS issue #83 documents a Korean CN7NPE 260902 unit whose official updater expects a .ver manifest plus G5W_*.enc containers; the Option 2 loose TAR bundle was not recognized. The maintainer said the Option 2 package issue was fixed, but the posted report does not establish support for the different .ver + .enc lineage.
- This is a strong reason not to infer support for the CEEV Korean Ioniq 6 merely from S5W_M and 260902. Exact CEEV update-agent/package-format compatibility remains INDETERMINATE.
- Option 1 requires Engineering Mode > USB Copy > Update DSP > Update OTA. The existence of an Update OTA menu alone does not prove the car's OTA path will execute the package.

### 10.6 Safety and coexistence

- NEMESIS 1.17+ uses /system/bin/app_process for LivePatch. Its compatibility script checks for a modified app_process and HMG-API versions.
- Upstream compatibility code requires HMG-API >= 1.1.0-rc.10 in cases where HMG-API is present; older/unknown versions are refused. This is not a blanket recommendation to install both.
- Keep HMG-API uninstalled on this vehicle while NEMESIS compatibility is being researched. Do not manually replace app_process or uninstall an older HMG-API under an already-installed NEMESIS.
- Emergency USB support is a recovery aid, not proof of recovery from every boot failure or corruption.
- Do not execute undocumented OTA Test toggles, force version numbers, craft manifests, alter signed update metadata, downgrade, or use another vehicle's firmware payload.

### 10.7 Revised IVS-0R decision

| Gate | Status | Reason |
|---|---|---|
| General S5W_M prerequisite | PASS | Vehicle SW string contains S5W_M |
| General firmware threshold | PASS | 260902 is later than 250818 |
| Exact CEEV KOR 260902 install success | INDETERMINATE | Issue #82 is a support request, no successful exact-build receipt |
| Option 1 execution on this vehicle | NOT VERIFIED | Requires actual Update DSP/Update OTA path |
| Option 2 package lineage compatibility | INDETERMINATE | TAR extractor format vs possible .ver/.enc updater lineage not proven |
| NEMESIS 1.17.3 source-level architecture | REVIEWED | README, LivePatch, CLI docs, compat.sh, install-recovery.sh, migrate.sh |
| Porter 1.17.3 fix | SOURCE-CLAIM CONFIRMED | Changelog + issue #142; no target vehicle execution |
| Safe rollback on this exact HU | NOT VERIFIED | No recovery drill or stock firmware recovery evidence |
| NEMESIS + HMG-API co-install | HOLD / AVOID | Shared app_process ownership and compatibility checks |

### 10.8 Next evidence required

1. Non-identifying photo of the car's Engineering Mode USB Copy menu, showing whether Update DSP exists; do not share VIN or account identifiers.
2. If available, official Hyundai update package metadata for this exact model/market/build, with serial/VIN/account details removed. Do not modify or repack it.
3. An exact CEEV.KOR.S5W_M.V039.001.260902 successful NEMESIS install report including NEMESIS version and post-install verification, preferably maintainer-confirmed.
4. A verified stock recovery route for this exact head-unit family before any installation.
5. Package-by-package compatibility receipts; Porter success alone is insufficient.

### 10.9 Sources

- NEMESIS upstream README: https://github.com/xwtk/hmg_nemesis
- LivePatch spec: https://github.com/xwtk/hmg_nemesis/blob/main/09-LivePatch.md
- Debugging/CLI interface: https://github.com/xwtk/hmg_nemesis/blob/main/03-Debugging-Execution-Interface.md
- USB package path: https://github.com/xwtk/hmg_nemesis/blob/main/02-USB-Update-Package.md
- Compatibility script: https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/boot/compat.sh
- Exact Ioniq 6 support request #82: https://github.com/xwtk/hmg_nemesis/issues/82
- Korean 260902 updater-format report #83: https://github.com/xwtk/hmg_nemesis/issues/83
- Porter regression #142: https://github.com/xwtk/hmg_nemesis/issues/142
- Ioniq 6 USA CarPlay touch issue #130: https://github.com/xwtk/hmg_nemesis/issues/130


## 11. NEMESIS reverse-engineering audit — source-level pass (2026-12-03)

Scope: public upstream source at current main branch, not a downloaded binary or a live head unit. Source files were inspected through GitHub contents/raw endpoints. No installer, package, firmware, exploit, or vehicle command was executed.

### 11.1 Source tree map

- native/: C implementation (main.c, su.c, livepatch.c, pkg.c, queue.c, host.c, prop.c, meta.c, stock.c).
- boot/: compat.sh, install-recovery.sh, migrate.sh, qb_hook.sh, cacerts.
- manager/: Android manifest, APK build sources and UI.
- porter/: DEX patch engine sources and tests.
- packages/: first-party packages.
- tests/: host tests, compatibility tests, package and LivePatch checks.
- tools/: build and packaging scripts.
- USB package path/ and USB OTA troubleShooter path/: separate installer-generation paths.

### 11.2 Process and privilege flow reconstructed

1. /system/etc/install-recovery.sh starts /system/xbin/nemesis watchdog at boot, retries up to five times, and checks ping.
2. watchdog starts/maintains service manager and other background processes.
3. CLI main.c routes normal commands to root handling. When an adb-shell child lacks CAP_SYS_ADMIN, it forwards mount-dependent operations to the init-started root daemon.
4. su.c exposes AF_UNIX stream sockets at /dev/nemesis.sock and /data/nemesis/root.sock.
5. Client protocol begins with NEM\x01, then flags, argc, and length-prefixed arguments; responses carry return code, output length, and output bytes.
6. Daemon forks a worker and executes the NEMESIS binary with the received arguments.
7. Package operations are serialized through queue.c job/run locks; queue state survives interrupted work and can be resumed.

### 11.3 Security observation — needs threat-model review, not yet a confirmed vulnerability

- su.c bind_one() chmods each created socket path to 0666.
- su.c reads SO_PEERCRED UID, but the inspected serve_client path only logs the UID; no per-UID allowlist/authorization check is visible in that request path.
- daemon_op_ok() rejects only daemon lifecycle commands (watchdog, svcmgr, usb-handler); other CLI operations are forwarded.
- This indicates a broad local privileged-command interface by design. Whether it is a vulnerability depends on the HU's local app/UID/SELinux threat model and intended trust boundary.
- AndroidManifest.xml marks MainActivity, DialogActivity, StoreActivity, TileActivity, EventReceiver and SetupReceiver exported. Their intent handling and caller validation require separate audit.
- Do not publish this as a confirmed exploitable CVE. Required follow-up: inspect SELinux policy and socket labeling, app UID context, exported component intent validation, and whether arbitrary installed apps can connect on the exact firmware.

### 11.4 LivePatch execution model confirmed in C

- livepatch.c stores metadata under /data/nemesis/livepatch and keeps the original system view in a separate lower bind mount.
- Patched outputs are bind-mounted over targets and remounted read-only.
- New-file support uses a directory farm overlay.
- app_process wrapper checks for --zygote and invokes nemesis boot-apply before execing app_process.real.
- NO_ADDR_COMPAT_LAYOUT_FIXUP prevents the second app_process invocation from reapplying boot work.
- LivePatch table rows track target, output path, stock MD5 and output MD5.
- The implementation uses SHA-1 for patch-chain keys and MD5 for file fingerprint fields. These are compatibility/integrity fingerprints, not modern cryptographic authenticity proofs.
- The source includes safe-mode state, damaged-output tracking, repair/discard commands and selftest. Exact recovery coverage still needs controlled test execution.

### 11.5 Package execution model confirmed

- A package is a ZIP with NEMESIS.data at its root.
- Package files are unpacked under /data/nemesis/apps/<id>/.
- Package hooks (preinstall, postinstall, preuninstall, postuninstall) run as root; services may specify system UID.
- The package manager checks path traversal, IDs, dependencies, version constraints, model/OS globs, locked packages and declared incompatibilities.
- First-party locked packages include usb-handler and nemesis.update-monitor.
- Legacy package hooks can remount /system and directly write it; LivePatch is not a universal rollback boundary for such hooks.

### 11.6 Update integrity and rollback boundary

- Update bundles include MD5SUMS; updater verifies listed files, checks the new binary can run, backs up current core files, stops daemons and replaces core components.
- migrate.sh runs compatibility checks before placing Porter engine files; a nonzero result makes updater restore the prior version.
- MD5SUMS detects accidental corruption but is not a signature/authenticity mechanism against a maliciously replaced bundle and checksum list. Release provenance/signature verification must be checked separately.
- The update script's rollback applies to the updater's managed core replacement. It does not guarantee recovery from arbitrary package scripts, bootloader damage, storage failure or firmware update failure.

### 11.7 Confirmed current version

- AndroidManifest.xml on upstream main reports versionName 1.17.3 and versionCode 31.
- This is source-tree version metadata, not independent verification that a specific release asset has the same bytes. Before use, compare tag/release asset hashes and source commit.

### 11.8 IVS-0R reverse-engineering status

| Gate | Result | Evidence / limitation |
|---|---|---|
| Source tree architecture | REVIEWED | Directory inventory |
| CLI dispatch | REVIEWED | native/main.c |
| Root daemon protocol | REVIEWED | native/su.c |
| Local authorization model | FLAGGED | 0666 sockets; peer UID read but no visible allowlist in inspected path; SELinux not yet checked |
| Boot start chain | REVIEWED | boot/install-recovery.sh, main.c |
| LivePatch mount and wrapper | REVIEWED | native/livepatch.c |
| Package lifecycle | REVIEWED | native/pkg.c and 05-Packages.md |
| Job serialization/recovery | PARTIAL | native/queue.c inspected; full fault-injection not run |
| Porter internals | PARTIAL | source tree and changelog; full algorithm and tests not executed |
| Manager exported components | FLAGGED | manifest inventory only; intent handling not audited |
| Binary reproducible build | NOT_RUN | no build performed |
| Head-unit dynamic trace | NOT_RUN | no NEMESIS installation / no ADB session |
| Exact Korean Ioniq 6 compatibility | INDETERMINATE | no exact-build successful install receipt |
| Recovery drill on target HU | NOT_RUN | no live modification |

### 11.9 Next source-analysis targets

1. Audit su.c authorization and SELinux labeling as a threat-model question.
2. Trace pkg.c hooks, path checks, archive extraction, dependency resolution and uninstall rollback.
3. Trace queue.c crash/power-loss state transitions and lock release.
4. Trace all LivePatch error branches, safe-mode counters, boot-apply and repair.
5. Audit Android exported components and intent extras.
6. Review Porter Java source and regression tests, then run tests in a host environment without connecting to a vehicle.
7. Compare release tag, source commit, artifact hashes and build recipe for reproducibility.

### 11.10 Source files and immutable blob identifiers observed

- native/main.c — fd6addc8be54f180515210f17e47cb070d9295e5
- native/su.c — 81456ddd57a1647087c802185f66f2352e7f38f3
- native/livepatch.c — 7b91a002ec8d894fa1c8071135c9598ff60226db
- native/pkg.c — 910228581513a5d3278d83225218958ffb7f251f
- native/queue.c — d69ada09e255ddde008e273e0e1aac947198120c
- boot/compat.sh — 461cae94897fe37728a7b81bea1cc5aba4dae516
- boot/install-recovery.sh — 441411327b0f58545fccc6d0830c167d078e860d
- boot/migrate.sh — 8b8b4ca1917a530a9256e7c145379976bc6d2993
- manager/AndroidManifest.xml — 9e178604921882f433856e3eaee051dc7289848a

### 11.11 Source links

- https://github.com/xwtk/hmg_nemesis/tree/main/NEMESIS%20Source/native
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/main.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/su.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/livepatch.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/pkg.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/queue.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/AndroidManifest.xml
- https://github.com/xwtk/hmg_nemesis/tree/main/NEMESIS%20Source/tests


## 12. Corrective audit and current decision — 2026-12-03

This section supersedes earlier ambiguous statements about Ioniq 6 compatibility and the latest 1.17.3 label.

### 12.1 Exact Ioniq 6 compatibility: maintainer confirmation found

- Upstream issue #82 contains the exact user vehicle software string: CEEV.KOR.S5W_M.V039.001.260902.
- The upstream maintainer closed the issue with: "Now does, use option 2 install."
- Official NEMESIS service guidance says Option 1 is known not to work on Ioniq 6 and recommends Option 2.
- Decision: Option 1 = NOT SUPPORTED for this model according to maintainer guidance. Option 2 = MAINTAINER-CONFIRMED PATH for the exact software family.
- Evidence limitation: issue #82 has no successful installation receipt or post-install verification. Therefore this is a maintainer support confirmation, not an independently reproduced installation.
- Issue #83 records a separate Korean CN7NPE 260902 failure to recognize the Option 2 archive; maintainer replied that an Option 2 package issue was fixed. Do not generalize that failure to CEEV, but retain it as evidence that 260902 alone does not prove all model variants work.

### 12.2 Release version correction

- GitHub Releases API currently reports latest published release v1.17.2 (published 2026-11-28), with USB package asset nemesis-usb-update-package.7z.
- The upstream main-branch README and AndroidManifest contain 1.17.3 changelog/version metadata, but the latest published release endpoint still returns v1.17.2. Treat 1.17.3 as source/main development state until a published release/tag and its assets are verified.
- Release asset metadata reports SHA-256:
  - nemesis-update-1.17.2.zip: 65e9f7333018d243142601e507ce5a6a53b8009fd3813de2127e97ccb3a8fa36
  - nemesis-usb-update-package.7z: fa594ce91030953b4daa38f40880d2a53d3a02bdbe8c4f6192ff75ba97f753e4
- These are GitHub asset digests, not independent source-to-binary reproducibility proofs or publisher signatures.

### 12.3 Critical co-install decision: do not combine HMG-API and NEMESIS

- HMG-API maintainers announced on 2026-11-28 that HMG-API is separating into a standalone manager and that co-installation with NEMESIS will no longer be supported.
- Their incident report documents real head units that failed to start Android after NEMESIS 1.17/HMG-API interaction; at least one was reportedly being replaced by a dealer.
- NEMESIS 1.17+ owns an app_process wrapper; HMG-API also historically modified app_process. The two projects have incompatible ownership assumptions for this critical boot component.
- Resolution: for this vehicle's research path, leave HMG-API uninstalled. Do not install, update, or uninstall it alongside NEMESIS. Do not manually alter app_process or app_process.real.

### 12.4 Boot failure incident and release boundary

- Upstream issue #117 documents Hyundai-logo boot hangs after updating to NEMESIS 1.17.1. The maintainer described a possible post-install restart edge case that could leave the HU inoperable and stated it was to be fixed in 1.17.2.
- The current published release is 1.17.2, which is later than that incident. This does not prove all boot failures are fixed; the maintainer's report itself includes cases where dealer intervention may be required.
- Resolution: never use 1.17.1 for a new installation/update. Do not treat pinhole reset as a guaranteed recovery method. Before any future installation, obtain the current published release and its recovery instructions; preserve a dealer-service fallback.

### 12.5 Porter #142: fix is present in source, not yet in latest published release

- Issue #142's maintainer reply says the proposed missing-reference check was fixed in upcoming 1.17.3.
- Current RefCheck.java contains looseRefs(): it checks override references that the reference build cannot resolve, translating them into target names and verifying constructor / invoke-direct members exist.
- porter_unit_test.sh compiles RefCheckTest.java and exits on test failure. Source inspection confirms this test route exists; it was not executed in this audit.
- Resolution: do not install or enable DEX/LivePatch packages that depend on cross-build override behavior until a published 1.17.3 release is available and its test suite is run. A successful build is not proof of runtime behavior.

### 12.6 Root Daemon local authorization: high-priority unresolved security risk

- su.c creates AF_UNIX sockets and chmods them 0666; /data/nemesis is created with mode 0755.
- It reads SO_PEERCRED but, in the inspected request path, only logs the peer UID. The request path does not show a per-UID allowlist. It forwards most CLI operations to the root NEMESIS binary, rejecting only a small set of daemon lifecycle operations.
- host.c implements a command to turn SELinux permissive (setenforce 0) and a restore path; the exact vehicle's kernel cmdline and live SELinux state were not available because NEMESIS is not installed.
- Android's security model relies on SELinux mandatory access control even for root processes; whether the socket is actually reachable by arbitrary apps depends on the target's SELinux state, policy, labels and filesystem permissions. No target-HU runtime proof is available.
- Classification: HIGH PRIORITY DESIGN RISK / POTENTIAL LOCAL PRIVILEGE BOUNDARY FAILURE, NOT a confirmed exploitable vulnerability on this vehicle.
- Resolution before production use: upstream should enforce an explicit peer-UID policy (e.g. only Manager/system/approved shell identities), verify peer credentials before parsing/dispatching commands, use restrictive socket permissions and SELinux labels, and add negative tests from untrusted app UIDs. Do not disable SELinux as a workaround. No exploit proof-of-concept was created.

### 12.7 Queue and package recovery boundary corrected

- queue.c marks jobs left in queued/running states after reboot as interrupted; it records whether a hook was active and warns that hook-side effects may be partial. The CLI/Manager offers resume/delete, but this is not automatic transaction rollback.
- Legacy package hooks (descriptor before 1.2) are intentionally allowed to remount and directly write /system. LivePatch cannot universally undo those arbitrary side effects.
- Resolution: classify package installation as a sequence of privileged hooks, not an atomic transaction. Before accepting a package, review its complete NEMESIS.data, every hook, service, app and file entry. Prefer modern LivePatch-managed packages; reject unknown legacy hooks for this vehicle until reviewed.

### 12.8 Android Manager exported components

- Manifest inspection confirms several exported activities/receivers without component-level permissions. This is not by itself proof of a vulnerability: some are intentionally exposed for launcher/system integration.
- Android's official guidance says exported components can be invoked by other apps and must validate caller/intent data or use permissions/non-exported components where appropriate.
- Resolution: audit MainActivity, DialogActivity, StoreActivity, TileActivity, EventReceiver and SetupReceiver implementation paths and their intent extras before making a security finding. No exploit was tested.

### 12.9 Actionable decision for this Ioniq 6

| Item | Decision |
|---|---|
| Platform prerequisite S5W_M / firmware 260902 | PASS (general prerequisite) |
| Option 1 DSP OTA | DO NOT USE; upstream says Ioniq 6 unsupported |
| Option 2 USB package | MAINTAINER-CONFIRMED for exact CEEV software family; no independent install receipt |
| Published installer version | v1.17.2 is latest published release observed |
| 1.17.3 | Source/main version only in current evidence; wait for published release for Porter #142 fix |
| HMG-API co-install | PROHIBITED / avoid |
| Unknown packages and DEX patches | HOLD pending review and published Porter fix |
| Root Daemon security | HOLD for security review; target SELinux/socket runtime unknown |
| Installation performed by this audit | NO |

### 12.10 Sources reviewed

- https://github.com/xwtk/hmg_nemesis/issues/82
- https://github.com/xwtk/hmg_nemesis/issues/83
- https://github.com/xwtk/hmg_nemesis/issues/117
- https://github.com/xwtk/hmg_nemesis/issues/142
- https://github.com/xwtk/hmg_nemesis/releases/latest
- https://xwtk.cloud/services/nemesis/
- https://github.com/Open-HMG/HMG-API/discussions/444
- https://developer.android.com/privacy-and-security/risks/android-exported
- https://source.android.com/docs/security/features/selinux
- https://source.android.com/docs/core/runtime/zygote


## 13. Deep audit round 3 — ZIP extraction, exported confirmation UI, daemon resource limits (2026-12-03)

Scope: additional source inspection of upstream main plus Android official security guidance. Static source review only. No exploit, package, binary, or vehicle test was run.

### 13.1 ZIP extraction is a new high-priority supply-chain review item

Source: NEMESIS Source/native/zip.c.

Confirmed defensive checks:
- Rejects absolute paths beginning with slash or backslash.
- Rejects any entry name containing two consecutive dots.
- Rejects encrypted entries and unsupported compression methods.
- Supports stored and deflate entries; ignores __MACOSX and .DS_Store.
- Manifest paths for hooks/apps/services separately reject a '..' path component.

Unresolved parser/resource limits visible in inspected implementation:
- Compressed and uncompressed sizes are allocated directly with malloc; no per-entry uncompressed-size cap, total extraction cap, entry-count cap, or compression-ratio cap is visible in this path.
- No CRC-32 verification is visible after inflate/copy.
- Central-directory/local-header consistency and full file-bound checks require further audit; this code reads central-directory sizes and then seeks to local header data.
- Every extracted file is chmod 0755, not only declared executable scripts.
- The name check is a simple substring check rather than canonical path resolution; although it blocks common traversal strings, a hardened extractor should normalize components and validate the resolved destination remains under the staging root.
- No symlink extraction was observed; entries are written as regular files by write_all.

Classification: untrusted ZIP input can plausibly cause resource exhaustion or integrity ambiguity if package parsing is reachable with attacker-controlled archives. Exploitability is NOT established. Package installation runs hooks as root, so package provenance and review are essential.

Recommended upstream remediation:
1. Enforce maximum archive bytes, entries, per-file uncompressed bytes, aggregate uncompressed bytes and compression ratio before allocation.
2. Verify CRC-32 and local-header/central-directory agreement.
3. Reject duplicate normalized paths and all non-regular file types.
4. Canonicalize every output path and enforce containment beneath a pre-created staging directory using directory-relative safe file operations.
5. Extract to a fresh private staging directory, then validate metadata and content hashes before running any hook.
6. Add malformed-archive, zip-bomb, duplicate-path, traversal, truncated-header and CRC-failure regression tests.

### 13.2 Exported DialogActivity: user-confirmation spoofing risk

- AndroidManifest.xml sets DialogActivity exported=true and has no component-level permission on that declaration.
- DialogActivity.bind() accepts nemesis_mode and message/name/path extras from the incoming Intent.
- onYes() dispatches sensitive operations for modes including wipe, confirm_uninstall, confirm_stop, confirm_clear_log, confirm_ota_block, confirm_selinux_off, confirm_adb_usb and confirm_adb_tcp.
- The inspected path does not demonstrate that the launching caller is authenticated or that all sensitive modes can only be created by trusted internal callers.
- The operations still require the user to press the displayed confirmation button in the normal UI path; no automatic silent wipe or SELinux change was demonstrated.
- A malicious local app may potentially launch a forged confirmation screen or mislead the user into approving a privileged action. This is a UI/intent trust-boundary risk, not a proven privilege-escalation exploit.

Recommended remediation:
1. Make DialogActivity non-exported and route legitimate cross-process events through a private receiver/service.
2. If external entry is required, protect it with a signature-level permission and validate caller UID/signature.
3. Replace string mode dispatch from untrusted extras with an allowlisted internal enum/session token.
4. Never accept destructive target IDs, paths, or operation mode from arbitrary external intents.
5. Add instrumentation tests proving an untrusted app cannot open privileged confirmation modes or change the active session.

Android guidance recommends non-exported components for internal flows and signature permissions for trusted cross-app communication; exported sensitive components need manifest or code-level authorization. Sources: Android Intent security guide and permission-based access control guidance.

### 13.3 Root daemon: denial-of-service surface

- su.c forks a worker for each accepted AF_UNIX connection.
- serve_client performs blocking reads of the magic, flags, argc and length-prefixed arguments; no per-client read deadline or active-worker cap was visible in the inspected path.
- SO_PEERCRED UID is logged but not used for an allowlist in the inspected path.
- A client that can reach the socket may therefore hold a worker while sending an incomplete request; repeated connections could consume process slots/resources. This is a source-level risk hypothesis, not a demonstrated attack on the vehicle.
- Reachability remains conditional on socket DAC permissions, SELinux labels/policy, and app process domain on the exact head unit.

Recommended remediation:
- Authenticate/authorize peer UID and SELinux domain before request parsing/dispatch.
- Set strict read/write deadlines, maximum concurrent workers, and per-UID connection quotas.
- Use a bounded worker pool rather than unbounded fork-per-connection.
- Close malformed/slow clients and log rate-limited denials.
- Add negative tests for partial frames, oversized argc/strings, slow clients and concurrent connection floods.

### 13.4 Queue lock regression and 1.17.2 mitigation

- Issue #123 documented a package hook starting a background daemon that inherited job.lock, keeping the queue locked until that daemon stopped.
- Current queue.c opens job.lock with O_CLOEXEC; current README 1.17.2 changelog describes the queue no longer hanging after a package hook starts a background program.
- This is a source-level fix and maintainer-reported regression closure; a fresh host fault-injection test was not run here.
- Preserve this as a known fixed regression, not a current confirmed defect.

### 13.5 app_process power-loss mitigation

- Current README 1.17.2 changelog says LivePatch writes app_process.real fully to storage before installing its startup wrapper, installs only over stock app_process, and leaves already-modified pairs untouched.
- This directly addresses the power-loss window reported around #117/#120.
- It reduces a specific interruption hazard; it does not prove that all boot failures are eliminated or that recovery is possible after arbitrary system modification.

### 13.6 Updated IVS-0R decision

| Area | Finding | Status |
|---|---|---|
| ZIP path traversal | common absolute and '..' patterns rejected | PARTIAL PASS; hardened canonicalization still needed |
| ZIP resource bounds | no visible caps on sizes/count/ratio | FLAGGED; exploitability not tested |
| ZIP integrity | no CRC check visible | FLAGGED |
| Package hooks | run as root | CONFIRMED; package provenance critical |
| DialogActivity | exported, mode/extras drive privileged confirmation UI | FLAGGED; no caller auth observed in inspected path |
| Root daemon slow clients | blocking protocol and fork per client | FLAGGED; socket reachability unknown |
| Queue lock FD leak | O_CLOEXEC fix in current source / 1.17.2 notes | FIX PRESENT; test not run |
| app_process power-loss ordering | 1.17.2 changelog mitigation | FIX CLAIMED IN RELEASE NOTES; no target HU test |
| Exact vehicle dynamic proof | no NEMESIS installed | NOT_RUN |

### 13.7 Sources

- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/zip.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/su.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/queue.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/pkg.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/AndroidManifest.xml
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/src/com/nemesis/manager/DialogActivity.java
- https://github.com/xwtk/hmg_nemesis/issues/123
- https://github.com/xwtk/hmg_nemesis/issues/117
- https://developer.android.com/agents/skills/security/android-intent-security/skill
- https://developer.android.com/privacy-and-security/risks/access-control-to-exported-components
- https://source.android.com/docs/security/features/selinux/concepts


## 14. 4th audit — current upstream reconciliation and actionable remediation (2026-12-03)

### 14.1 Version state: distinguish main-branch source from published release

Freshly fetched upstream default-branch README now contains a 1.17.3 changelog, and AndroidManifest.xml reports versionName 1.17.3. The changelog includes:
- Porter override-reference and constructor/invoke-direct checks, including issue #142.
- Porter unit-test script: tests/porter_unit_test.sh.
- Other package/LivePatch fixes and daemon routing for adb shell.

However, GitHub Releases/latest still resolves to published v1.17.2 (release commit 96fb4fd, 28 Nov 2026). Therefore 1.17.3 is present in main source, but is NOT a published stable release in the checked release endpoint. Do not install a main-branch build or treat the changelog as proof of a released binary. Porter #142 is source-level fix-present; test execution and release-asset inclusion remain NOT_VERIFIED.

### 14.2 Correction: HMG-API coexistence status is nuanced, not simply "already prohibited"

HMG-API maintainers' 28 Nov announcement says coexistence will soon no longer be supported, and says users with HMG-API should stay on NEMESIS 1.16.x for now. If already on NEMESIS 1.17, they advise HMG-API 1.1.0-rc.10 and explicitly warn not to uninstall older HMG-API before updating it. NEMESIS v1.17.2 release notes also state HMG-API >=1.1.0-rc.10 can coexist under the current compatibility check.
Decision for this vehicle: since NEMESIS/HMG-API are not confirmed installed, install neither as a combined stack. Do not install HMG-API just to satisfy the compatibility gate. Revisit only after both projects publish a stable, jointly tested migration path and the exact Korean CEEV software is covered.

### 14.3 DialogActivity finding is confirmed at manifest level

Fresh default-branch AndroidManifest.xml confirms:
- DialogActivity is android:exported=true.
- No android:permission is declared on that activity.
- It uses singleTask.
DialogActivity.bind() reads mode and operation-related extras; onNewIntent() calls bind() for incoming intents except one special pkg_updates case. The previously inspected onYes() dispatches privileged operations for selected modes.
This confirms an externally addressable activity that accepts mode data. It does NOT alone prove a privilege escalation: actual operation paths, session checks, and OS caller restrictions still require full call-graph/runtime verification. Nevertheless, the correct upstream fix is to make internal confirmation flows non-exported, or use a signature permission and validate caller/session for legitimate external callers. A safer architecture is private internal Activity plus a narrow exported trampoline that accepts only a fixed, non-privileged allowlist and never accepts destructive operation modes or paths.

### 14.4 Root Daemon authorization finding strengthened

Fresh source confirms:
- AF_UNIX listener sockets are chmod 0666.
- NEMESIS root directory is chmod 0755.
- SO_PEERCRED is read only after the request magic, flags, argc and all argument strings have been received.
- The peer UID is logged but no allowlist decision is made in the inspected request path.
- Each accepted client is handled by fork_worker(), which forks one process per connection.
- The worker reads synchronously; no per-client deadline or concurrency cap was visible in the inspected functions.
This is stronger evidence of a missing application-layer authorization check than the prior report. Whether an ordinary Android app can reach the socket on the exact HU still depends on SELinux domain policy and socket labels. Classify as HIGH-PRIORITY LOCAL PRIVILEGE-BOUNDARY RISK, not as a proven remote vulnerability or demonstrated exploit.

Required upstream fix order:
1. Restrict socket DAC permissions and assign explicit SELinux labels/policy.
2. Obtain peer credentials immediately after accept, before parsing payload.
3. Enforce explicit UID plus signing-identity/SELinux-domain authorization; reject unknown peers.
4. Bound connection count and use poll/select deadlines for complete frames.
5. Bound argument lengths/output and avoid unbounded fork-per-client.
6. Add tests that verify unauthorised UID is rejected before any request is parsed or dispatched.

### 14.5 ZIP parser: precise remaining gaps and proposed acceptance criteria

Current upstream zip.c still:
- Reads the central directory entry's CRC field but does not compare it with a computed CRC after decompression.
- Allocates csize and usize from archive metadata without explicit per-file or aggregate extraction limits in zip_iter().
- Does not visibly cap entry count or compression ratio.
- Uses local header name/extra lengths to seek to data but does not visibly compare local filename, method, flags and CRC/sizes against central directory values.
- Uses a substring check for '..' rather than component-aware canonical path validation.
- Extracts all regular members with mode 0755.
- Ignores some ZIP64 sentinel values but does not implement ZIP64.
Acceptance criteria for an upstream patch:
A. Reject archive larger than configured maximum; reject excess entries; cap per-member and aggregate expanded bytes and compression ratio before allocation.
B. Check arithmetic overflow and ensure every central-directory/local-header/data span is inside the archive.
C. Require local and central names/method/flags to match; support data descriptor only with strict validation.
D. Verify CRC-32 and exact decompressed byte count.
E. Reject duplicate normalized paths and every non-regular entry; use directory-relative extraction that cannot escape staging.
F. Use 0644 for data by default; mark only explicitly declared hook/script files executable.
G. Run tests for malformed EOCD, truncated local header, mismatch fields, CRC corruption, zip bomb, duplicate paths, traversal, long names and empty files.
No patch has been applied to upstream NEMESIS, and none of these tests has been run in this audit.

### 14.6 Vehicle-specific decision

Vehicle software reported by user: CEEV.KOR.S5W_M.V039.001.260902.
Issue #82 is closed and records that exact string; prior maintainer response indicated Option 2. This is model/software-family support evidence, not an independent successful install receipt.
The upstream repository remains clear that Option 1 is a distinct DSP OTA route and Option 2 is the USB update-package route. For this Ioniq 6, retain Option 1 = DO NOT USE and Option 2 = maintainer-confirmed compatibility, but HOLD actual installation until security/recovery criteria are satisfied.

### 14.7 Execution and validation status

- Current upstream main README, zip.c, su.c, pkg.c, queue.c, AndroidManifest.xml and DialogActivity.java were fetched.
- GitHub Releases/latest was opened and resolves to v1.17.2.
- Android official exported-component guidance and HMG-API maintainers' separation announcement were checked.
- No upstream source was changed.
- No vehicle install, USB package preparation, firmware modification, ADB access, exploit, package execution or head-unit test was performed.
- No Porter unit test or ZIP regression test was executed.
- No vulnerability is claimed as confirmed exploitable.

### 14.8 Remediation deliverables

Before any installation, request upstream maintainer answers or code changes for:
1. Root daemon UID/SELinux authorization and bounded protocol handling.
2. DialogActivity export/permission and intent-mode trust boundary.
3. ZIP size/CRC/local-header/path hardening.
4. Published v1.17.3 release with Porter tests and reproducible asset checksums.
5. A tested recovery procedure for the exact CEEV.KOR software and a proof that stock app_process can be restored without Android boot.

Sources:
- https://github.com/xwtk/hmg_nemesis/blob/main/README.md
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/zip.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/su.c
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/AndroidManifest.xml
- https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/src/com/nemesis/manager/DialogActivity.java
- https://github.com/xwtk/hmg_nemesis/issues/82
- https://github.com/xwtk/hmg_nemesis/releases/latest
- https://github.com/Open-HMG/HMG-API/discussions/444
- https://github.com/Open-HMG/HMG-API/blob/main/CHANGELOG.md
- https://developer.android.com/privacy-and-security/risks/access-control-to-exported-components
- https://developer.android.com/agents/skills/security/android-intent-security/skill
