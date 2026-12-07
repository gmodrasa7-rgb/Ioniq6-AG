# Ioniq6-AG

Hyundai Ioniq 6 / Gen5W head-unit research repository.

## Imported upstream snapshots

All six projects are preserved independently under `vendor/`:

- `vendor/NEMESIS/` — https://github.com/xwtk/hmg_nemesis
- `vendor/HMG-API/` — https://github.com/Open-HMG/HMG-API
- `vendor/hmgapi-wireless-cp-aa/` — https://github.com/Open-HMG/hmgapi-wireless-cp-aa
- `vendor/hmgapi-adb/` — https://github.com/Open-HMG/hmgapi-adb
- `vendor/hmgapi-adbd/` — https://github.com/Open-HMG/hmgapi-adbd
- `vendor/hmgapi-nemesis-shortcut/` — https://github.com/Open-HMG/hmgapi-nemesis-shortcut

**Import status:** six independently pinned upstream snapshots. Current file counts, byte sizes, exact commit IDs and checksum-manifest parity are generated from the actual repository tree in [UPSTREAM_IMPORT_AUDIT.md](UPSTREAM_IMPORT_AUDIT.md); the full historical audit is preserved in [UPSTREAM_IMPORT_HISTORY.md](UPSTREAM_IMPORT_HISTORY.md).

See [UPSTREAM_IMPORT_AUDIT.md](UPSTREAM_IMPORT_AUDIT.md) for current counts and pins, [UPSTREAM_IMPORT_HISTORY.md](UPSTREAM_IMPORT_HISTORY.md) for historical corrections, and [IMPORT_AUDIT/VERIFICATION_RUNS.md](IMPORT_AUDIT/VERIFICATION_RUNS.md) for exact CI run receipts.

## License and provenance

The six imported projects carry AGPL-3.0 license files. Each upstream remains separately attributed; imported source is not represented as original work. Preserve copyright and license notices in all derivative work. Consult the applicable license text before redistributing modified versions.

## Compatibility and safety

This repository is a source archive and research workspace, not an installation bundle certified for every Ioniq 6.

NEMESIS, HMG-API, and their extensions have a documented compatibility boundary. Do not install or combine versions solely because they coexist here. Check exact upstream release notes, firmware/product selectors, recovery method, and file ownership before any vehicle-side change.

The imported Wireless project contains Ioniq 6 offline integration tests. Any green result is synthetic/fake-head-unit evidence only, not proof of physical-car operation. Korean Ioniq 6 compatibility remains unverified until matched to the exact head-unit product, firmware and private stock binary; the private-stock test is skipped when that exact stock image is unavailable.

## Automation

- `.github/workflows/import-upstreams.yml` imports pinned source snapshots.
- `.github/workflows/test-ioniq6-offline.yml` runs the upstream synthetic Ioniq 6 integration tests with the official HMG-API SDK.

See workflow logs and the import audit before relying on any result.


## IVS-0R upstream delta audit (2026-12-03)

See [IVS0R_UPSTREAM_DELTA_AUDIT_2026-12-03.md](IVS0R_UPSTREAM_DELTA_AUDIT_2026-12-03.md) for the latest CEEV KOR on-car probe evidence, NEMESIS/HMG-API/Korea Projection release boundary, opendbc harness correction, Hyundai consent-endpoint gap, and safe read-only implementation gates.

## Current head-unit research

See [HEAD_UNIT_INTEGRATION_RESEARCH.md](HEAD_UNIT_INTEGRATION_RESEARCH.md) for the 2026-12-03 NEMESIS/HMG-API compatibility review and [VEHICLE_DATA_CONTROL_INTEGRATION.md](VEHICLE_DATA_CONTROL_INTEGRATION.md) for the official Hyundai Developers data path, AUREN integration, security model and remote-command boundary. These are research/design records; no live vehicle connection or vehicle-side command is claimed.
