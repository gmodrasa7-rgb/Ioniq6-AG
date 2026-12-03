# NEMESIS upstream remediation specification — Ioniq 6 safety track

Date: 2026-12-03
Status: PROPOSAL ONLY — not merged upstream; no vehicle execution.
Target evidence baseline: public xwtk/hmg_nemesis main source inspected 2026-12-03; GitHub Releases/latest observed at v1.17.2; main contains 1.17.3 changelog.

## 0. Decision and scope

- Do not install NEMESIS or HMG-API together. HMG-API maintainers announced separation from NEMESIS; issue #397 documents real Android boot failures involving shared app_process ownership.
- Do not install a main-branch/dev build. Treat 1.17.3 source as unreleased until an immutable release/tag and asset checksums are published.
- This document proposes upstream-quality fixes for three source-level trust boundaries: native root daemon, Android confirmation activity, ZIP extraction.
- This document does not provide a vehicle exploit, firmware bypass, OTA payload, forced updater procedure, or install instructions.
- Exact Ioniq 6 software remains CEEV.KOR.S5W_M.V039.001.260902. Exact install/recovery success remains unverified.

## 1. Root daemon: authenticate before parsing; bound resources

### Observed source facts
- AF_UNIX listening sockets are chmod 0666 in the inspected source.
- SO_PEERCRED is read after request fields are consumed in the inspected request path.
- Peer UID is logged; an explicit UID allowlist was not observed in that path.
- A worker is forked per accepted connection; blocking reads and a worker cap/deadline were not observed in the inspected functions.
- Whether ordinary apps can reach the socket is unresolved until exact head-unit SELinux labels, policy and process domains are inspected.

### Required design
1. Set restrictive socket owner/group/mode; never rely on 0666 as the authorization boundary.
2. Apply explicit SELinux file labels and domain policy for the intended client set.
3. Immediately after accept(), obtain SO_PEERCRED (and relevant security context where supported) before reading any protocol bytes.
4. Authorize against an explicit allowlist of expected UID + signing identity and/or SELinux domain. Fail closed on missing credentials, unknown UID, unknown domain or unexpected client identity.
5. Separate read-only commands from privileged mutation commands. Apply a narrower capability allowlist to each trusted client.
6. Enforce protocol version, maximum argc, maximum argument length, maximum total request bytes and maximum response bytes.
7. Use bounded workers or a single bounded event loop; add connection quotas and strict monotonic read/write deadlines. Never permit a client to hold a worker indefinitely with a partial frame.
8. Reject malformed frames before dispatch. Do not log secrets or full sensitive command arguments.
9. Ensure child processes close listener/client descriptors not required by the child; preserve close-on-exec semantics.

### Acceptance tests
- Unknown UID is rejected before the first protocol byte is read.
- Correct UID but wrong signing identity/domain is rejected.
- Missing/failed SO_PEERCRED fails closed.
- Slowloris/partial magic/partial length/string frames terminate at deadline.
- argc, argument length, total request and response over-limits are rejected without allocation spikes.
- Concurrent connection flood never exceeds configured worker/process/memory bounds.
- Denied requests produce no privileged side effect.
- Authorized read-only client cannot invoke mutation commands.
- SELinux enforcing-mode tests prove intended client succeeds and untrusted domains fail.
- Tests run under sanitizers/host harness where feasible; target-device SELinux verification remains a separate gate.

## 2. DialogActivity: remove untrusted privileged confirmation entry

### Observed source facts
- Manifest declares DialogActivity exported=true with no component-level permission on the inspected declaration.
- bind(Intent) reads operation mode and display/path/name-related extras.
- onNewIntent() rebinds incoming intents; the inspected onYes() dispatches selected privileged operations.
- A normal confirmation tap remains part of the UI flow; no silent operation or privilege-escalation exploit was demonstrated.

### Required design
1. Make DialogActivity non-exported if it is an internal confirmation screen.
2. If external integration is essential, expose only a narrow trampoline protected by signature-level permission and caller validation.
3. The trampoline must accept a fixed non-privileged action allowlist only. It must not accept destructive modes, filesystem paths, package IDs, arbitrary labels or operation parameters.
4. Move sensitive operation state into an internal session object created by trusted code. Pass an opaque, one-time, short-lived token rather than a raw operation mode.
5. Bind the confirmation UI to the immutable session; reject stale, replayed, mismatched or already-consumed tokens.
6. Validate caller UID/signature at entry and again before dispatch; do not rely on the displayed text as authorization.
7. Render operation identity and target from trusted session data, not caller-supplied extras.
8. Ensure onNewIntent cannot replace an active privileged confirmation session with untrusted data.

### Acceptance tests
- External untrusted app cannot launch DialogActivity.
- External app cannot reach privileged confirmation modes through the trampoline.
- Wrong signature, UID, token, expiry, replay and session mismatch are rejected.
- onNewIntent cannot mutate an existing trusted confirmation.
- Internal trusted flow still displays the correct operation and target.
- No privileged operation is dispatched if caller/session validation fails.
- Instrumentation tests cover wipe/uninstall/stop/ADB/SELinux/OTA-block confirmation routes without executing destructive actions in test fixtures.

## 3. ZIP extractor: strict archive validation before extraction

### Observed source facts
- Source rejects common absolute paths and names containing '..', and rejects encrypted/unsupported compression entries.
- The inspected path allocates based on central-directory compressed/uncompressed sizes without visible per-file/aggregate/entry-count/ratio caps.
- CRC is read but a computed CRC comparison was not observed.
- Local-header and central-directory agreement checks were not visible in the inspected path.
- All extracted files were chmod 0755 in the inspected implementation.
- No exploitability was established.

### Required design
1. Reject archive bytes above a documented maximum before parsing.
2. Bound entry count, path length, per-entry uncompressed bytes, aggregate uncompressed bytes and compression ratio before allocation or inflate.
3. Check integer overflow for every offset, length, multiplication, addition and allocation size.
4. Validate EOCD and central-directory ranges entirely inside the archive; reject unsupported ZIP64 markers explicitly rather than interpreting sentinel values as ordinary sizes.
5. For each entry, validate local-header signature and bounds; require local filename, compression method and relevant flags to agree with the central-directory record. Validate data descriptors when permitted.
6. Verify CRC-32 over exact decompressed bytes and verify the decompressed byte count equals the declared uncompressed size.
7. Normalize path components; reject absolute paths, '.', '..', empty/ambiguous components, duplicate normalized paths, NUL/control characters, platform separators ambiguity and non-regular file types.
8. Extract only into a newly created private staging directory. Use directory-relative no-follow operations (or equivalent safe APIs) so symlink/race/path replacement cannot escape the staging root.
9. Default extracted data to 0644 and directories to 0755. Mark executable only files explicitly declared as hooks/scripts by validated package metadata.
10. Do not run hooks until the entire archive, manifest, paths, hashes and file types pass validation.
11. On any failure, remove the staging tree and leave installed package state unchanged.

### Acceptance tests
- Valid stored and deflate archives pass.
- Bad EOCD, truncated central directory, truncated local header and out-of-range offsets fail.
- Local/central filename, method, flags, CRC and size mismatch fail.
- CRC corruption and decompressed-size mismatch fail.
- Excess archive size, entry count, per-file size, aggregate size and compression ratio fail before large allocation.
- Integer-overflow boundary cases fail safely.
- Duplicate normalized paths, traversal, absolute paths, separator tricks, NUL/control characters and unsupported file types fail.
- Empty files and long-but-within-limit names behave deterministically.
- Failure leaves no partially installed package and invokes no hook.
- Extracted non-hook data is not executable.

## 4. Release and supply-chain gate

A release candidate is not accepted merely because the main branch changelog names a version.

Required release evidence:
- Immutable signed/tagged release and published assets.
- SHA-256 checksums for every asset, published through a trusted release channel.
- Reproducible build instructions and preferably build provenance/attestation.
- Porter unit tests (including issue #142 regression) executed in CI with logs attached.
- ZIP parser regression suite and daemon/Android instrumentation tests executed in CI.
- Release notes identify source commit and test matrix.
- No forced update, unsigned package, modified updater manifest or cross-vehicle firmware payload.

## 5. Vehicle-specific go/no-go gates

Current user vehicle: CEEV.KOR.S5W_M.V039.001.260902.

| Gate | Required evidence | Current status |
|---|---|---|
| General S5W_M prerequisite | SW Info string | PASS |
| General firmware threshold | NEMESIS documented threshold comparison | PASS |
| Exact build compatibility | Successful install and post-install receipt on same CEEV build | INDETERMINATE |
| Option 2 package lineage | Maintainer evidence plus exact updater-format compatibility | MAINTAINER INDICATION; independent receipt absent |
| Stock recovery | Tested recovery route for this exact HU family | NOT VERIFIED |
| Root daemon hardening | Patch + tests + target SELinux verification | NOT VERIFIED |
| DialogActivity hardening | Patch + instrumentation tests | NOT VERIFIED |
| ZIP hardening | Patch + regression suite | NOT VERIFIED |
| Published release | Immutable release and verified checksums | Recheck before any decision |
| HMG-API coexistence | Separate stable architecture and joint physical-car validation | DO NOT CO-INSTALL |

Decision: HOLD installation. The correct next step is upstream patch review and non-destructive regression testing, not vehicle installation.

## 6. Independent evidence / sources

- NEMESIS main README and changelog: https://github.com/xwtk/hmg_nemesis
- NEMESIS releases: https://github.com/xwtk/hmg_nemesis/releases
- NEMESIS root daemon source: https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/su.c
- NEMESIS ZIP source: https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/native/zip.c
- NEMESIS Android manifest: https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/AndroidManifest.xml
- DialogActivity: https://github.com/xwtk/hmg_nemesis/blob/main/NEMESIS%20Source/manager/src/com/nemesis/manager/DialogActivity.java
- HMG-API separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API boot failure issue #397: https://github.com/Open-HMG/HMG-API/issues/397
- Android exported component access control: https://developer.android.com/privacy-and-security/risks/access-control-to-exported-components
- Android intent security: https://developer.android.com/agents/skills/security/android-intent-security/skill
- SELinux concepts: https://source.android.com/docs/security/features/selinux/concepts

## 7. Evidence ledger

- OBSERVED: source declarations and control flow listed in sections 1–3.
- INFERENCE: potential local privilege-boundary abuse, UI spoofing and resource exhaustion if the relevant inputs are reachable.
- NOT ESTABLISHED: arbitrary-app socket reachability on exact HU, exploitability, privilege escalation, silent destructive operation, successful malicious ZIP execution.
- NOT RUN: host tests, sanitizers, Android instrumentation, exact-vehicle installation, recovery drill, firmware operation.
- CHANGE MADE: this proposal document only; upstream xwtk/hmg_nemesis is unchanged.


## 8. Recovery-path correction — no-PC emergency USB is not proven recovery

The HMG-API #397 report documents a NEMESIS emergency-USB recovery route that does not require a PC, but explicitly says that the recovery stick had not worked on a car at the time of the report. It also says that if Android/zygote does not start, the emergency stick may not be mounted by Android's storage service; pre-enabled ADB or dealer service are described as dependable routes in that failure state. This is a maintainer issue report, not a validated recovery drill for the user's CEEV.KOR.S5W_M.V039.001.260902 unit.

Decision:
- A smartphone + OTG USB preparation route may be investigated as a no-PC logistics option, but it is NOT evidence that the installer or recovery package is valid for this vehicle.
- Do not treat emergency USB as a safety net or permission to install.
- Before installation, require an independently verified stock-recovery route for the exact head-unit build and a non-destructive confirmation that the required USB media is recognized.
- If a future failure leaves Android down and ADB was not already enabled, do not improvise file replacement or firmware procedures; use Hyundai/dealer recovery.

Source: https://github.com/Open-HMG/HMG-API/issues/397


## 9. Community field guide cross-check — Ioniq Members 2026-12-02 + JMK primary docs

### 9.1 The forum guide is useful, but it mixes distinct evidence classes
The Ioniq Members post (2026-12-02) is a first-hand user explanation of Gen5W NEMESIS and a package catalogue snapshot dated 2026-12-01. It is not a compatibility certificate for every listed feature on every car. Treat package feature claims as package-level claims; check each package's model, firmware, dependency and hardware matrix separately.

### 9.2 Exact Ioniq 6 NEMESIS evidence updated
- NEMESIS issue #82 contains the user's exact software string CEEV.KOR.S5W_M.V039.001.260902.
- NEMESIS maintainer xwtk replied: "Now does, use option 2 install." The issue was closed.
- This upgrades the finding from a generic S5W_M inference to MAINTAINER-CONFIRMED OPTION-2 SUPPORT INDICATION for the exact reported software string.
- It still does NOT provide an independent successful installation receipt, a same-build recovery drill, or a guarantee that every 260902 Ioniq 6 variant is identical.
- Option 1 (DSP OTA) remains DO NOT USE for this vehicle unless a new exact-vehicle supported entrypoint is documented.
- Option 2 documentation describes a Gen5W/TCC803x stock USB system-package flow; development firmware exercised is listed as 260507. Exact Ioniq 6 260902 success still needs a real installation receipt.
- Issue #83 is a different car (Korean Avante N facelift CN7NPE, 260902). Its author reported the USB tar package was not recognized; maintainer replied that an Option 2 package issue was fixed. Do not transfer the Avante's updater-format failure to the Ioniq 6, but retain it as evidence that same firmware suffix alone does not guarantee same model/updater path.

### 9.3 JMK Gen5W package evidence — strong new result for domestic Ioniq 6
Current JMK-labs/jmk-gen5w README and user docs identify a domestic Ioniq 6 in the supported-vehicle matrix.
- General JMK feature matrix: domestic Ioniq 6 is listed with checkmarks for consent-screen handling and Active Ambient; the JMK docs also say several vehicle-independent launcher/button functions work across models.
- HUD/TBT matrix: domestic Ioniq 6 is explicitly checked for Android Auto instrument-cluster/HUD navigation and wireless CarPlay + cluster/HUD navigation.
- JMK documentation states that wireless projection needs the stock Wi-Fi configuration to match; its Wi-Fi Driver package is only active on supported head-unit hardware. If the HU is incompatible, the package reports that it is unsupported.
- JMK describes its USB package installer as a package-level installation on top of an already-installed NEMESIS. It does not remove the initial NEMESIS installation prerequisite.
- JMK's installer checks conflicts and skips incompatible components. It specifically lists Leafia, 단풍 and HMG-API as conflicting with JMK Wireless AutoPlay/HUD; another Wi-Fi package conflicts with JMK Wi-Fi Driver. This is a package conflict matrix, not evidence that HMG-API is mandatory for NEMESIS.
- JMK's own docs recommend a 5 GHz phone hotspot for its Wi-Fi Driver workflow and list RTL88x2BU/RTL8851BU USB Wi-Fi dongles, including ipTIME A3000MINI and AX900MINI as examples. Exact Ioniq 6 dongle behavior is not separately proven by the support matrix.
- JMK docs state its package is unofficial and modifies vehicle software; do not treat uninstall claims as proof of recovery from arbitrary system-level failure.

### 9.4 HMG-API dependency corrected
- NEMESIS itself does not require HMG-API as a universal prerequisite.
- Individual community packages may require HMG-API hooks/API or conflict with it; inspect each package descriptor and documentation.
- HMG-API 1.1.0 is the last release checked with NEMESIS and the release notes say it was tested with NEMESIS 1.17.1 on a car. The maintainers have announced that later HMG-API versions will become standalone and won't be checked against NEMESIS; newer NEMESIS releases after 1.17.1 are also not covered by that HMG-API car test.
- For this currently unmodified vehicle, do not install HMG-API merely because a package catalogue mentions it. Prefer one manager architecture and avoid mixing competing projection/Wi-Fi packages. Re-evaluate only if a specific desired package requires HMG-API and both projects provide a current jointly tested migration path.

### 9.5 Feature matrix — evidence status for this Ioniq 6
| Feature in the café post | Current evidence for domestic Ioniq 6 | Decision |
|---|---|---|
| Wireless Android Auto | JMK Wireless AutoPlay general docs; exact Ioniq 6 support is not explicitly checked in the TBT/CarPlay matrix as a separate row | PLAUSIBLE; test only after safe NEMESIS baseline |
| Wireless CarPlay | JMK matrix explicitly checks domestic Ioniq 6 | PACKAGE SUPPORT INDICATED |
| Android Auto TBT to cluster/HUD | JMK matrix explicitly checks domestic Ioniq 6 | PACKAGE SUPPORT INDICATED |
| CarPlay TBT to cluster/HUD | JMK matrix explicitly checks domestic Ioniq 6 | PACKAGE SUPPORT INDICATED |
| USB Wi-Fi dongle | JMK supports certain chipsets and model-gated driver; exact Ioniq 6 hardware result not separately evidenced | VERIFY HU Wi-Fi module/chipset first |
| Active Ambient | JMK general matrix lists domestic Ioniq 6; command guard checks vehicle lighting command before use | PACKAGE SUPPORT INDICATED |
| Consent-screen behavior | JMK general matrix lists domestic Ioniq 6; it now describes waiting for the user to view the safety notice before proceeding, not silently suppressing safety | PACKAGE SUPPORT INDICATED; preserve safety notice |
| Custom warmer UI | General matrix marks domestic Ioniq 6 for consent/ambient only, not custom warmer/seat experimental functions | NOT CONFIRMED |
| Auto heated/cooled seats | No exact Ioniq 6 support evidence in reviewed JMK matrix | NOT CONFIRMED |
| Manual preconditioning button | Café claim; no exact Ioniq 6 package receipt checked in this pass | NOT CONFIRMED |
| SmartTube / YouTube while parked | Café claim; not checked against package manifest/model list here | NOT CONFIRMED; parked-only safety requirement |
| EQ Engine | Third-party package exists; no exact Ioniq 6 hardware/DSP confirmation | NOT CONFIRMED |
| Button Mapper | JMK documents launcher button remapping generally; exact Ioniq 6 button map needs validation | PARTIAL |
| Timed auto-lock | User reports exist, but exact package and Ioniq 6 compatibility not verified | NOT CONFIRMED |
| Bluetooth PAN | General NEMESIS feature/package claim; exact build test not checked | NOT CONFIRMED |
| Charge-port button | Third-party report confirms an Ioniq 5 test, not this Ioniq 6 | NOT CONFIRMED |
| Rear camera dashcam | No exact model-specific package evidence reviewed | NOT CONFIRMED |

### 9.6 Smartphone-only path — split package preparation from initial system install
- JMK package docs provide a prebuilt USB ZIP and say to extract it to USB, then run its script from the already-installed NEMESIS Manager. A phone + OTG may be sufficient for this package preparation, subject to filesystem/ZIP extraction correctness.
- NEMESIS Option 2 also has a prebuilt USB package asset; its documented flow uses the stock USB system-package upgrade UI, not the Engineering Mode DSP menu.
- The source docs explain the package format and build process, but do not explicitly certify Android-phone preparation or a phone-only end-to-end install for this exact Ioniq 6.
- Therefore smartphone + OTG is a plausible preparation workflow, not a validated install method. Do not proceed until the maintainer confirms the exact current asset, package layout, model coverage and a recovery path for CEEV.KOR.S5W_M.V039.001.260902.
- Do not use the café's package list as a reason to install a Wi-Fi dongle or any package before the base NEMESIS and vehicle recovery gates pass.

### 9.7 New source links checked
- NEMESIS exact Ioniq 6 issue #82: https://github.com/xwtk/hmg_nemesis/issues/82
- NEMESIS Korean Avante N 260902 Option 2 issue #83: https://github.com/xwtk/hmg_nemesis/issues/83
- NEMESIS Option 2 technical documentation: https://github.com/xwtk/hmg_nemesis/blob/main/02-USB-Update-Package.md
- NEMESIS published release v1.17.2: https://github.com/xwtk/hmg_nemesis/releases/latest
- JMK package repository and support matrix: https://github.com/JMK-labs/jmk-gen5w
- JMK vehicle support docs: https://jmk-labs.github.io/jmk-gen5w/cars/
- JMK package installation/conflict docs: https://jmk-labs.github.io/jmk-gen5w/install/
- JMK Wi-Fi and feature docs: https://jmk-labs.github.io/jmk-gen5w/features/
- HMG-API separation announcement: https://github.com/Open-HMG/HMG-API/discussions/444
- HMG-API v1.1.0 release: https://github.com/Open-HMG/HMG-API/releases

### 9.8 Evidence ledger update
- OBSERVED: NEMESIS maintainer comment on issue #82 says exact Ioniq 6 software string can use Option 2.
- OBSERVED: JMK public support matrix explicitly lists domestic Ioniq 6 for selected functions and HUD/TBT.
- OBSERVED: JMK install docs identify package conflicts and prerequisite NEMESIS.
- INFERENCE: selected JMK features are promising on this domestic Ioniq 6, but exact firmware/build and installed package receipts still matter.
- NOT ESTABLISHED: successful NEMESIS installation on this exact unit, Wi-Fi dongle function on this exact HU, exact feature operation for every café-listed package, phone-only initial installation, stock recovery.
- NOT RUN: no vehicle installation, USB test, Wi-Fi dongle test, driving test or package execution.
