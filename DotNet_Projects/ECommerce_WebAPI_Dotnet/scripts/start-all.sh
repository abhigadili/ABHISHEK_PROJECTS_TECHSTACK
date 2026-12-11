#!/usr/bin/env bash
# Builds the solution once, then starts the API gateway and all 10 microservices (native dotnet processes).
# Usage: scripts/start-all.sh [--no-build]
set -u
. "$(dirname "$0")/_common.sh"
[ "${1:-}" = "--no-build" ] || { echo "==> dotnet build"; dotnet build "$ROOT/ECommerce_WebAPI_Dotnet.sln" -nologo -v q 2>&1 | grep -E "error|Warn|Error" | head -20; }
echo "==> starting services"
for s in "${SERVICES[@]}"; do n="${s%%:*}"; [ -d "$(svc_dir $n)" ] && start_dll "$n" "$(svc_dir $n)" "ECom.$n.Api.dll" "${s##*:}"; done
[ -d "$ROOT/src/ApiGateway/ECom.Gateway.Api" ] && start_dll Gateway "$ROOT/src/ApiGateway/ECom.Gateway.Api" ECom.Gateway.Api.dll "$GATEWAY_PORT"
echo "==> waiting for health"
for s in "${SERVICES[@]}"; do n="${s%%:*}"; p="${s##*:}"; [ -d "$(svc_dir $n)" ] || continue
  if wait_http "http://localhost:$p/health" 90; then echo "  OK   $n :$p"; else echo "  FAIL $n :$p (see logs/$n.log)"; fi; done
[ -d "$ROOT/src/ApiGateway/ECom.Gateway.Api" ] && { wait_http "http://localhost:$GATEWAY_PORT/health" 60 && echo "  OK   Gateway :$GATEWAY_PORT" || echo "  FAIL Gateway (see logs/Gateway.log)"; }
echo "Swagger (via gateway): http://localhost:$GATEWAY_PORT/swagger"
