#!/usr/bin/env bash
# Stops everything started by start-all.sh using the recorded PIDs (never pkill -f), then waits for the ports to be released.
. "$(dirname "$0")/_common.sh"
for f in "$RUN_DIR"/*.pid; do [ -f "$f" ] || continue; n="$(basename "$f" .pid)"; pid="$(cat "$f")"
  if kill -0 "$pid" 2>/dev/null; then kill "$pid" && echo "stopped $n ($pid)"; fi; rm -f "$f"; done
for s in "${SERVICES[@]}" "Gateway:$GATEWAY_PORT"; do pid="$(our_pid_on_port "${s##*:}")"; [ -n "$pid" ] && kill "$pid" && echo "stopped ${s%%:*} by port ($pid)"; done
for i in $(seq 1 20); do busy=0; for s in "${SERVICES[@]}" "Gateway:$GATEWAY_PORT"; do port_in_use "${s##*:}" && busy=1; done; [ $busy = 0 ] && break; sleep 1; done
for s in "${SERVICES[@]}" "Gateway:$GATEWAY_PORT"; do port_in_use "${s##*:}" && echo "WARNING: port ${s##*:} (${s%%:*}) is still in use by a process that is not tracked in .run/ - stop it manually"; done
exit 0
