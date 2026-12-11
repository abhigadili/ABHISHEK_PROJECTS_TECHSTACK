#!/usr/bin/env bash
# Starts the 10 services + gateway as plain Node processes (PID files in .run/, logs in logs/). Idempotent.
# NOTE: when run from automation, redirect output to a file (child processes inherit pipes): scripts/start-all.sh > logs/start.out 2>&1 < /dev/null
. "$(dirname "$0")/_common.sh"
only="${1:-}"
start_one() {
  local name="$1" dir="$2" port="$3" pidf="$ROOT/.run/$1.pid"
  if [ -f "$pidf" ] && kill -0 "$(cat "$pidf")" 2>/dev/null; then echo "already running: $name (pid $(cat "$pidf"))"; return; fi
  if ss -ltn | grep -q ":$port "; then echo "PORT $port busy, refusing to start $name"; return 1; fi
  [ -f "$ROOT/$dir/dist/index.js" ] || { echo "missing build for $name: run scripts/build-all.sh"; return 1; }
  ( cd "$ROOT" && nohup node "$dir/dist/index.js" start > "$ROOT/logs/$name.log" 2>&1 < /dev/null & echo $! > "$pidf" )
  for i in $(seq 1 60); do curl -fs "http://127.0.0.1:$port/health/live" >/dev/null 2>&1 && { echo "OK   $name :$port"; return; }; sleep 1; done
  echo "FAIL $name :$port (see logs/$name.log)"; return 1
}
rc=0
if [ -z "$only" ] || [ "$only" = identity ]; then start_one identity services/identity 23101 || rc=1; fi
for s in $SERVICES; do [ "$s" = identity ] && continue; if [ -z "$only" ] || [ "$only" = "$s" ]; then start_one "$s" "services/$s" "${PORTS[$s]}" || rc=1; fi; done
if [ -z "$only" ] || [ "$only" = gateway ]; then start_one gateway gateway "${GATEWAY_PORT:-23080}" || rc=1; fi
exit $rc
