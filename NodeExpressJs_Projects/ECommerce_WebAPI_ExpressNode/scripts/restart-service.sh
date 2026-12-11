#!/usr/bin/env bash
# Usage: scripts/restart-service.sh <identity|customer|...|gateway>   (stops only OUR process of that service, then starts it again)
. "$(dirname "$0")/_common.sh"; n="${1:?service name}"
declare -A P=([gateway]="${GATEWAY_PORT:-23080}"); for s in $SERVICES; do P[$s]=${PORTS[$s]}; done
pid=""; [ -f "$ROOT/.run/$n.pid" ] && pid="$(cat "$ROOT/.run/$n.pid")"
is_ours() { [ -n "$1" ] && [ -d "/proc/$1" ] && [ "$(readlink "/proc/$1/cwd")" = "$ROOT" ] && tr '\0' ' ' < "/proc/$1/cmdline" | grep -q "dist/index.js"; }
is_ours "$pid" || pid="$(ss -ltnp 2>/dev/null | grep ":${P[$n]} " | sed -n 's/.*pid=\([0-9]*\).*/\1/p' | head -1)"
if is_ours "$pid"; then kill -TERM "$pid"; for i in $(seq 1 15); do kill -0 "$pid" 2>/dev/null || break; sleep 1; done; fi
rm -f "$ROOT/.run/$n.pid"; exec "$ROOT/scripts/start-all.sh" "$n"
