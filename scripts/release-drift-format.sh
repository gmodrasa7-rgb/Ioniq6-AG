#!/usr/bin/env bash
set -euo pipefail
format_release_drift_entry() {
  printf '### %s\n- Latest release: %s (%s)\n- Latest release commit: \`%s\`\n- Pinned commit: \`%s\`\n\n' "$1" "$2" "$3" "$4" "$5"
}
