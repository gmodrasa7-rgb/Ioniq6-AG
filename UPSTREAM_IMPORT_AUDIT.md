# Upstream Source Inventory and Import Audit

Audit date: 2026-12-03 (UTC)
Target: https://github.com/gmodrasa7-rgb/Ioniq6-AG
Target default branch: main
Target initial commit: 133c88070b8cafe75bd880d5ec2d2dcf99286f36

## Primary upstreams

| Project | Upstream | Ref | Commit/tree SHA | Files | Bytes | License |
|---|---|---|---|---:|---:|---|
| NEMESIS | https://github.com/xwtk/hmg_nemesis | main | d154988cb430e53ad7f713bb0de0f5ab56348a24 | 565 blobs | 73,774,678 | AGPL-3.0 |
| HMG-API | https://github.com/Open-HMG/HMG-API | main | 430c18cce8484a8bc0c3e6cf201fe85139dbfa90 | 407 blobs | 4,397,686 | AGPL-3.0 |

Both primary upstream repositories were confirmed public. HMG-API's upstream release notes state that HMG-API 1.1.0 is the last release checked with NEMESIS; subsequent releases are not mutually checked. Do not assume cross-version compatibility.

## Related extension repositories identified

- https://github.com/Open-HMG/hmgapi-wireless-cp-aa — main @ bc849a222b5a585bcd47968e1442f6a68b49c29f
- https://github.com/Open-HMG/hmgapi-adb — main @ f09f277579ba4bbd11c5a0a0d4da04ec42c86bbf
- https://github.com/Open-HMG/hmgapi-adbd — main @ 731b13c89abed225efb695b491ee37a52db617c2
- https://github.com/Open-HMG/hmgapi-nemesis-shortcut — main @ cfd1a1e2afbe6357feea69b5da9105dad8859be4

## Import result: NOT COMPLETED

No upstream source code has been copied into this target repository yet. The only target content currently committed is README.md (provenance and safety policy).

The connected GitHub operations available in this execution can:
- enumerate upstream Git trees and read UTF-8 blobs;
- create UTF-8 or base64 blobs in the target repository;
- create trees and commits.

Verified limitation:
- source blob SHAs are not reusable directly in the target repository (GitHub rejected a source LICENSE blob SHA as an invalid target blob);
- binary blobs cannot be read by the available fetch_blob operation (UTF-8 decoding error, tested on a PNG);
- the NEMESIS tree includes binary payloads (audio, PCM, ZIP, JAR, delta and other assets) and totals about 73.8 MB.

Therefore a complete, byte-preserving copy cannot be truthfully claimed using the currently available GitHub connector operations. A text-only partial import would omit required runtime assets and would be misleading, so it was not committed.

## Required route for a true full copy

Use a Git-capable transfer path that can clone/download complete upstream Git objects and push them into this repository (or use a GitHub repository-import/mirroring workflow). Preserve each upstream LICENSE, NOTICE, copyright headers, and original file paths. Keep the upstream projects in separate directories to avoid filename collisions:

- vendor/NEMESIS/
- vendor/HMG-API/
- vendor/hmgapi-wireless-cp-aa/
- vendor/hmgapi-adb/
- vendor/hmgapi-adbd/
- vendor/hmgapi-nemesis-shortcut/

Record exact upstream commit IDs and verify every imported file with Git object SHA-1 plus a separate SHA-256 manifest. Do not merge or install NEMESIS and HMG-API together on a vehicle without an explicit compatibility audit.

## Verification status

- [x] Target repository exists and is public.
- [x] Target write permission confirmed.
- [x] Target was empty before README initialization.
- [x] NEMESIS upstream tree enumerated.
- [x] HMG-API upstream tree enumerated.
- [x] Related extension repositories identified.
- [x] Primary upstream license for NEMESIS and HMG-API confirmed as AGPL-3.0.
- [x] Cross-repository blob reuse tested and rejected by GitHub.
- [x] Binary-read limitation reproduced.
- [ ] Full source files imported.
- [ ] Binary/runtime assets imported.
- [ ] Per-file checksums compared.
- [ ] Build/tests executed.
- [ ] Ioniq 6 Korean head-unit compatibility verified.
