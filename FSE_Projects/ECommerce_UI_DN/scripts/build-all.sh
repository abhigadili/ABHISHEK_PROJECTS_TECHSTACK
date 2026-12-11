#!/usr/bin/env bash
# Production build of all six units: React shell + storefront, Angular account + admin, Next.js checkout + orders.
# Usage: scripts/build-all.sh [--clean]   (--clean wipes dist, .next, .angular and the Nx/babel caches first; needed after a failed Angular MF build)
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
if [ "${1:-}" = "--clean" ]; then rm -rf dist .nx .angular node_modules/.cache apps/mfe-checkout/.next apps/mfe-orders/.next; fi
export NX_DAEMON=false NX_TUI=false NEXT_TELEMETRY_DISABLED=1
FAIL=0
for p in mfe_storefront mfe_account mfe_admin shell mfe_checkout mfe_orders; do
  echo "==> build $p"
  npx nx run "$p:build" --skip-nx-cache > "$LOG_DIR/build-$p.log" 2>&1 < /dev/null && echo "    ok" || { echo "    FAILED (see logs/build-$p.log)"; tail -15 "$LOG_DIR/build-$p.log"; FAIL=1; }
done
[ $FAIL -eq 0 ] && echo "All units built." || { echo "Some builds failed."; exit 1; }
