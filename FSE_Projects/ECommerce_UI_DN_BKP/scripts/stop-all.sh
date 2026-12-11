#!/usr/bin/env bash
# Stops what start-all.sh / start-dev.sh started, by PID file and by port. Never uses pkill -f.
. "$(dirname "$0")/_common.sh"
for u in "${UNITS[@]}"; do n="${u%%:*}"; p="${u##*:}"
  pid="$(our_pid_on_port "$p")"
  if [ -n "$pid" ]; then kill "$pid" 2>/dev/null && echo "stopped $n (:$p, pid $pid)"; fi
done
for f in "$RUN_DIR"/*.pid; do [ -f "$f" ] || continue; pid="$(cat "$f")"; kill "$pid" 2>/dev/null; rm -f "$f"; done
sleep 1; for u in "${UNITS[@]}"; do p="${u##*:}"; port_in_use "$p" && echo "port $p still in use (not ours? check: ss -ltnp | grep :$p)"; done; exit 0
