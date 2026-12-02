# Import request

This file intentionally triggers `.github/workflows/import-upstreams.yml` on push to `main`.

Pinned source snapshots and exact commits are defined in the workflow. Do not interpret this request as authorization to install anything on a vehicle.

Second verification pass: trigger checksum re-import idempotence and Ioniq 6 offline integration workflow after action runtime upgrade.

Upstream release refresh requested 2026-12-03: NEMESIS v1.17.2, HMG-API v1.1.0, Wireless CarPlay + Android Auto v2.2.0. Preserve all other extension pins unless separately reviewed.

Post-refresh verification rerun: execute checksum import idempotence and offline Ioniq 6 integration against the release-pinned vendor tree committed after 2026-12-03 refresh.
