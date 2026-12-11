#!/usr/bin/env bash
# Restores database-backups/ into MySQL (new machine without running EF migrations).
# Usage: scripts/restore-databases.sh [full|schema]   (default: full = schema + data)
. "$(dirname "$0")/_common.sh"
: "${MYSQL_USER:?}"; : "${MYSQL_PASSWORD:?}"; export MYSQL_PWD="$MYSQL_PASSWORD"
MODE="${1:-full}"; B="$ROOT/database-backups"; H="-h${MYSQL_HOST:-127.0.0.1} -P${MYSQL_PORT:-3306} -u$MYSQL_USER"
for db in identity customer catalog inventory cart order payment shipping notification review; do
  d="ecom_$db"
  if [ "$MODE" = "schema" ]; then mysql $H < "$B/schema/$d.sql"; else mysql $H < "$B/full-dump/$d.sql"; fi && echo "restored $d ($MODE)"
done
