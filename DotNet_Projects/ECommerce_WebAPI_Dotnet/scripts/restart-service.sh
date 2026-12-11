#!/usr/bin/env bash
# Restart one service after rebuilding it. Usage: scripts/restart-service.sh Order
. "$(dirname "$0")/_common.sh"
n="$1"; p=""; for s in "${SERVICES[@]}"; do [ "${s%%:*}" = "$n" ] && p="${s##*:}"; done
dir="$(svc_dir "$n")"; dll="ECom.$n.Api.dll"; [ "$n" = "Gateway" ] && { p=$GATEWAY_PORT; dir="$ROOT/src/ApiGateway/ECom.Gateway.Api"; dll=ECom.Gateway.Api.dll; }
[ -f "$RUN_DIR/$n.pid" ] && kill "$(cat "$RUN_DIR/$n.pid")" 2>/dev/null; rm -f "$RUN_DIR/$n.pid"
old="$(our_pid_on_port "$p")"; [ -n "$old" ] && kill "$old"
for i in $(seq 1 20); do port_in_use "$p" || break; sleep 1; done
dotnet build "$dir" -nologo -v q --disable-build-servers -nodeReuse:false 2>&1 | grep -E " error |rror\(s\)"
start_dll "$n" "$dir" "$dll" "$p"; wait_http "http://localhost:$p/health" 90 && echo "$n up on :$p" || echo "$n FAILED (logs/$n.log)"
