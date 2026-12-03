# CI Validation Receipts

Audit date: 2026-12-03. These records distinguish repository/synthetic validation from physical vehicle evidence.

## Successful final runs

### Standalone source and synthetic integration validation

- Workflow run: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/47047832827
- Head commit: 22d674a1f111e45250073bfe7112a0b3f81d774c
- Conclusion: SUCCESS
- Generated current audit: 1,125 files / 68,254,258 bytes.
- SHA-256 manifest validation against every current vendor file: PASS.
- Release drift formatter regression: PASS.
- Official HMG-API 1.1.0 SDK SHA-256: PASS.
- Synthetic Ioniq 6 integration assertions: 78 passed, 0 failed, 1 skipped.
- The skipped assertion is the private-stock hash check because the exact owner's Korean head-unit stock image was not supplied.

### Sequential import then post-import validation

- Workflow run: https://github.com/gmodrasa7-rgb/Ioniq6-AG/actions/runs/47047880281
- Request commit: a9f5fda6afff8040c7274e0919da56de5a756e84
- Final imported tree commit: 560ca2311602c82732386efef259758485d49815
- Overall conclusion: SUCCESS.
- Import job: SUCCESS; exact six pinned upstream commits fetched, source SHA-256 checks passed, current audit regenerated and committed.
- Dependent verify-import job: SUCCESS; checkout of committed main tree, SDK checksum, release formatter regression and synthetic Ioniq 6 suite all passed.
- Synthetic assertions: 78 passed, 0 failed, 1 skipped (private stock hash).

## Preserved negative CI results

- Runs 47047701711, 47047714533 and 47047810018 failed at the release formatter regression step.
- Their logs show the test attempted to source the helper from the parent workspace directory rather than the repository checkout.
- Cause: the test script contained an escaped Bash parameter expansion for BASH_SOURCE, so the repository-root calculation treated it literally.
- Correction: use the actual \${BASH_SOURCE[0]} expansion; the corrected test passed in runs 47047832827 and 47047880281.
- These were test-harness failures, not vehicle tests or failures of the upstream synthetic integration suite.

## Evidence boundary

The synthetic suite exercises a fake head unit and supported upstream model selectors. It does not verify the owner's physical Korean CEEV.KOR 260902 unit, its private app_process hash, real wireless projection, live vehicle data, or vehicle actuation. The skipped private-stock check remains NOT_RUN.
