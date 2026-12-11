#!/usr/bin/env bash
# Checks everything needed to run the project and prints how to install what is missing.
. "$(dirname "$0")/_common.sh"
MISSING=0
ok() { echo "  [ok]      $1"; }
miss() { echo "  [MISSING] $1  ->  $2"; MISSING=1; }
echo "== Prerequisites"
if command -v dotnet >/dev/null && dotnet --list-sdks | grep -q '^8\.'; then ok ".NET 8 SDK ($(dotnet --version))"; else miss ".NET 8 SDK" "https://dotnet.microsoft.com/download/dotnet/8.0"; fi
if command -v dotnet-ef >/dev/null || dotnet tool list -g 2>/dev/null | grep -q dotnet-ef; then ok "dotnet-ef tool (only needed to ADD migrations)"; else echo "  [optional] dotnet-ef  ->  dotnet tool install -g dotnet-ef --version 8.0.10"; fi
if command -v mysql >/dev/null; then ok "mysql client"; else miss "mysql client" "apt install mysql-client | brew install mysql-client | winget install Oracle.MySQL"; fi
if [ -n "${MYSQL_USER:-}" ] && mysql -h"${MYSQL_HOST:-127.0.0.1}" -P"${MYSQL_PORT:-3306}" -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" -e "select 1" >/dev/null 2>&1; then ok "MySQL server reachable with credentials from .env.local"; else miss "MySQL reachable with .env.local credentials" "install MySQL 8 and create .env.local from .env.example"; fi
if command -v docker >/dev/null && docker info >/dev/null 2>&1; then ok "Docker (used ONLY for Redis, RabbitMQ and Kafka)"; else miss "Docker running" "https://docs.docker.com/get-docker/  (or install Redis/RabbitMQ/Kafka natively - see docs)"; fi
command -v python3 >/dev/null && ok "python3 (for scripts/e2e-smoke.py)" || echo "  [optional] python3 for the e2e smoke test"
exit $MISSING
