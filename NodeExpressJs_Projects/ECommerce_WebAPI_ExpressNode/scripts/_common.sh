#!/usr/bin/env bash
# Shared helpers: load .env, locate root, service table.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
if [ -f "$ROOT/.env" ]; then set -a; . "$ROOT/.env"; set +a; fi
SERVICES="identity customer catalog inventory cart order payment shipping notification review"
declare -A PORTS=([identity]=23101 [customer]=23102 [catalog]=23103 [inventory]=23104 [cart]=23105 [order]=23106 [payment]=23107 [shipping]=23108 [notification]=23109 [review]=23110)
mysql_cli() { MYSQL_PWD="$MYSQL_PASSWORD" mysql -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u "$MYSQL_USER" "$@"; }
mkdir -p "$ROOT/logs" "$ROOT/.run"
