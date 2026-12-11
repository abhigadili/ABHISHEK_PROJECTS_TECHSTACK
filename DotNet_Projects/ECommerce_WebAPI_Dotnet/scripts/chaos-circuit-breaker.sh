#!/usr/bin/env bash
# Resilience demo: stops the Catalog service, then calls Cart "add item" (which needs Catalog) repeatedly.
# Expect: first calls fail with 502 (connection refused, retried), then the circuit OPENS and calls fail fast with 503 "circuit breaker open".
# Finally Catalog is restarted and the circuit closes again.
. "$(dirname "$0")/_common.sh"
GW="http://localhost:$GATEWAY_PORT"
TOK=$(curl -s -X POST $GW/api/v1/auth/login -H 'content-type: application/json' -d '{"userNameOrEmail":"alice","password":"Alice@123"}' | python3 -c "import sys,json;print(json.load(sys.stdin)['accessToken'])")
PID=$(curl -s "$GW/api/v1/products?pageSize=1" | python3 -c "import sys,json;print(json.load(sys.stdin)['items'][0]['id'])")
echo "== stopping Catalog"; pid="$(our_pid_on_port 26103)"; [ -n "$pid" ] && kill "$pid"; sleep 3
OPEN=0
for i in $(seq 1 10); do
  out=$(curl -s -w "\n%{http_code} %{time_total}s" -X POST $GW/api/v1/cart/items -H "authorization: Bearer $TOK" -H 'content-type: application/json' -d "{\"productId\":\"$PID\",\"quantity\":1}")
  code=$(echo "$out" | tail -1); title=$(echo "$out" | head -1 | python3 -c "import sys,json
try: print(json.load(sys.stdin).get('title',''))
except Exception: print('')")
  echo "call $i -> $code  $title"; echo "$title" | grep -qi "circuit" && OPEN=1
done
echo "== restarting Catalog"; "$ROOT/scripts/restart-service.sh" Catalog >/dev/null; sleep 20
code=$(curl -s -o /dev/null -w "%{http_code}" -X POST $GW/api/v1/cart/items -H "authorization: Bearer $TOK" -H 'content-type: application/json' -d "{\"productId\":\"$PID\",\"quantity\":1}")
echo "after recovery (circuit may stay open up to the 15s break duration): $code"
[ $OPEN = 1 ] && echo "RESULT: circuit breaker opened (PASS)" || { echo "RESULT: circuit never opened (FAIL)"; exit 1; }
