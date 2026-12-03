# Import request

This file intentionally triggers `.github/workflows/import-upstreams.yml` on push to `main`.

Pinned source snapshots and exact commits are defined in the workflow. Do not interpret this request as authorization to install anything on a vehicle.

Second verification pass: trigger checksum re-import idempotence and Ioniq 6 offline integration workflow after action runtime upgrade.

Upstream release refresh requested 2026-12-03: NEMESIS v1.17.2, HMG-API v1.1.0, Wireless CarPlay + Android Auto v2.2.0. Preserve all other extension pins unless separately reviewed.

Post-refresh verification rerun: execute checksum import idempotence and offline Ioniq 6 integration against the release-pinned vendor tree committed after 2026-12-03 refresh.

Release pin update 2026-12-03: HMG-API ADB v1.0.1 exact commit d10daa67b65400ce26283b8b49a65d836581452c. Re-import all six pinned upstream snapshots and regenerate checksums, symlink inventories, Git tree inventories, and UPSTREAM_COMMITS.tsv. Do not install or modify any vehicle files.


Sequential validation request 2026-12-03: re-import the existing six exact pins, regenerate the current audit from actual file bytes, verify every SHA-256 manifest, and run the dependent post-import synthetic test job. No vehicle-side action.
