#!/usr/bin/env bash
# Stops what start-all.sh started. A process is only touched when it is one of OURS: its working directory is the project root
# and its command line runs dist/index.js. Looks up the PID file first, then the listening port. Never uses pkill -f.
. "$(dirname "$0")/_common.sh"
is_ours() { local pid="$1"; [ -n "$pid" ] && [ -d "/proc/$pid" ] && [ "$(readlink "/proc/$pid/cwd")" = "$ROOT" ] && tr '\0' ' ' < "/proc/$pid/cmdline" | grep -q "dist/index.js"; }
port_pid() { ss -ltnp 2>/dev/null | grep ":$1 " | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -1; }
declare -A P=([gateway]="${GATEWAY_PORT:-23080}"); for s in $SERVICES; do P[$s]=${PORTS[$s]}; done
for n in gateway $SERVICES; do
  pid=""; [ -f "$ROOT/.run/$n.pid" ] && pid="$(cat "$ROOT/.run/$n.pid")"
  is_ours "$pid" || pid="$(port_pid "${P[$n]}")"
  if is_ours "$pid"; then
    kill -TERM "$pid" 2>/dev/null; for i in $(seq 1 15); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done
    kill -0 "$pid" 2>/dev/null && kill -KILL "$pid"; echo "stopped $n (pid $pid)"
  fi
  kill -0 "${pid:-0}" 2>/dev/null || rm -f "$ROOT/.run/$n.pid"
done
