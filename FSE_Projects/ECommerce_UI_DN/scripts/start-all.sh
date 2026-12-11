#!/usr/bin/env bash
# Serves the production builds: shell :27000 (+ /api proxy), storefront :27001, account :27002, admin :27003 (tools/serve-dist.mjs), checkout :27004, orders :27005 (next start).
# Needs the backend gateway (default http://localhost:26080). Env: GATEWAY_URL.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
for u in "${UNITS[@]}"; do p="${u##*:}"; if port_in_use "$p"; then echo "port $p already in use - run scripts/stop-all.sh first"; exit 1; fi; done
for d in dist/apps/shell apps/mfe-checkout/.next apps/mfe-orders/.next; do [ -e "$d" ] || { echo "$d missing - run scripts/build-all.sh"; exit 1; }; done
curl -fs -m 3 "$GATEWAY_URL/health" >/dev/null || echo "WARNING: backend gateway $GATEWAY_URL is not reachable; screens will show errors until it is up."
export NEXT_TELEMETRY_DISABLED=1
nohup node tools/serve-dist.mjs > "$LOG_DIR/serve-dist.log" 2>&1 < /dev/null & echo $! > "$RUN_DIR/serve-dist.pid"
( cd apps/mfe-checkout && nohup npx next start -p 27004 > "$LOG_DIR/checkout.log" 2>&1 < /dev/null & echo $! > "$RUN_DIR/checkout.pid" )
( cd apps/mfe-orders   && nohup npx next start -p 27005 > "$LOG_DIR/orders.log"   2>&1 < /dev/null & echo $! > "$RUN_DIR/orders.pid" )
for u in "${UNITS[@]}"; do n="${u%%:*}"; p="${u##*:}"; path=/; [ "$n" = checkout ] && path=/mfe-checkout/cart; [ "$n" = orders ] && path=/mfe-orders/orders
  if wait_http "http://localhost:$p$path" 60; then echo "  OK   $n :$p"; else echo "  FAIL $n :$p (see logs/)"; fi; done
echo "Open http://localhost:27000"
