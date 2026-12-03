#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "\${BASH_SOURCE[0]}")/.." && pwd)"
source "$ROOT/scripts/release-drift-format.sh"
actual="$(format_release_drift_entry "xwtk/hmg_nemesis" "v9.9.9" "2026-12-03" "0123456789abcdef0123456789abcdef01234567" "89abcdef0123456789abcdef0123456789abcdef")"
expected='### xwtk/hmg_nemesis
- Latest release: v9.9.9 (2026-12-03)
- Latest release commit: \`0123456789abcdef0123456789abcdef01234567\`
- Pinned commit: \`89abcdef0123456789abcdef0123456789abcdef\`'
[[ "$actual" == "$expected" ]]
printf '%s\n' "release drift formatter: PASS"
