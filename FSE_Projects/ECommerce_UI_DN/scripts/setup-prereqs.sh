#!/usr/bin/env bash
# Checks what is needed to build and run the UI and says how to install what is missing. Exit code 1 when a required tool is missing.
. "$(dirname "$0")/_common.sh"; MISSING=0
ok() { echo "  [ok]       $1"; }; miss() { echo "  [MISSING]  $1  ->  $2"; MISSING=1; }; opt() { echo "  [optional] $1"; }
echo "== Prerequisites"
if command -v node >/dev/null; then v="$(node -v | tr -d v)"; maj="${v%%.*}"; min="$(echo "$v" | cut -d. -f2)"
  if [ "$maj" -gt 20 ] || { [ "$maj" -eq 20 ] && [ "$min" -ge 11 ]; }; then ok "Node $v (20.11+ required; Angular 19 + Next 15 build with it)"; else miss "Node >= 20.11 (found $v)" "https://nodejs.org or nvm install 20"; fi
else miss "Node.js" "https://nodejs.org or nvm install 20"; fi
command -v npm >/dev/null && ok "npm $(npm -v)" || miss "npm" "ships with Node"
command -v curl >/dev/null && ok "curl" || miss "curl" "apt install curl"
command -v ss >/dev/null && ok "ss (iproute2; port checks)" || miss "ss" "apt install iproute2"
if curl -fs -m 3 "$GATEWAY_URL/health" >/dev/null; then ok "Backend gateway reachable at $GATEWAY_URL"; else opt "Backend gateway NOT reachable at $GATEWAY_URL - start ECommerce_WebAPI_Dotnet (scripts/start-infra.sh && scripts/start-all.sh) before using the UI"; fi
for p in 27000 27001 27002 27003 27004 27005; do port_in_use $p && opt "port $p is already in use (run scripts/stop-all.sh if it is this project)"; done
if command -v docker >/dev/null && docker info >/dev/null 2>&1; then ok "Docker (only for the ELK logging stack in the backend project)"; else opt "Docker not running - needed only for Elasticsearch/Kibana"; fi
CH="${CHROME_BIN:-$(command -v google-chrome || command -v chromium || true)}"; [ -n "$CH" ] && ok "Chrome/Chromium ($CH) for screenshots" || opt "Chrome/Chromium (only for browser checks; no browser is downloaded by this project)"
exit $MISSING
