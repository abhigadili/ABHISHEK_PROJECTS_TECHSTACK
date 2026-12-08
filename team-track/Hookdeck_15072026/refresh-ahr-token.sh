#!/bin/bash
# Re-exports a fresh $AHR_DEMO_TOKEN without touching any containers.
# Use this if your token expires mid-demo (each one is valid ~1 hour).
#
# MUST be run with `source`, not executed directly:
#   source refresh-ahr-token.sh

_ahr_refresh_token_main() {
  local SCRIPT_DIR
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  AHR_DEMO_TOKEN=$(python3 "$SCRIPT_DIR/gen_token.py") || { echo "FAILED to generate token"; return 1; }
  export AHR_DEMO_TOKEN
  echo "AHR_DEMO_TOKEN refreshed (valid ~1 hour from now)."
}

_ahr_refresh_token_main
unset -f _ahr_refresh_token_main
