#!/usr/bin/env bash
# Development mode: Next.js dev servers (HMR) on :27004/:27005, Angular dev servers on :27002/:27003, and watch-builds of the React units served by tools/serve-dist.mjs (:27000/:27001).
# Slower to start than start-all.sh; use it while editing. Stop with scripts/stop-all.sh.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
for u in "${UNITS[@]}"; do p="${u##*:}"; port_in_use "$p" && { echo "port $p in use - run scripts/stop-all.sh"; exit 1; }; done
export NX_DAEMON=false NX_TUI=false NEXT_TELEMETRY_DISABLED=1
bg() { local name="$1"; shift; nohup "$@" > "$LOG_DIR/dev-$name.log" 2>&1 < /dev/null & echo $! > "$RUN_DIR/dev-$name.pid"; }
bg checkout bash -c "cd apps/mfe-checkout && exec npx next dev -p 27004"
bg orders   bash -c "cd apps/mfe-orders && exec npx next dev -p 27005"
bg account  npx nx serve mfe_account --port 27002
bg admin    npx nx serve mfe_admin   --port 27003
bg shell-watch      npx nx run shell:build:development --watch
bg storefront-watch npx nx run mfe_storefront:build:development --watch
echo "waiting for the first React builds..."; for i in $(seq 1 120); do [ -f dist/apps/shell/index.html ] && [ -d dist/apps/mfe-storefront ] && break; sleep 2; done
bg serve node tools/serve-dist.mjs shell storefront
for u in shell:27000 storefront:27001 account:27002 admin:27003 checkout:27004 orders:27005; do n="${u%%:*}"; p="${u##*:}"; wait_http "http://localhost:$p$([ "$n" = checkout ] && echo /mfe-checkout/cart || { [ "$n" = orders ] && echo /mfe-orders/orders || echo /; })" 120 && echo "  OK   $n :$p" || echo "  FAIL $n :$p (logs/dev-*.log)"; done
echo "Open http://localhost:27000   (React edits rebuild automatically; reload the page)"
