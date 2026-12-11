#!/usr/bin/env bash
# Restore the backups into MySQL.   Usage: ./99_restore_all.sh [full|schema|data]   (default full)
#   full   = full-dump/*.sql   (CREATE DATABASE + schema + data, one transaction each)  <- normal choice
#   schema = schema/*.sql      (empty tables only; services then seed themselves on first start)
#   data   = data/*.sql        (INSERTs only; run AFTER schema into the same, already-created tables)
# Needs MYSQL_USER / MYSQL_PASSWORD (from ../.env.local or the environment). Optional: MYSQL_HOST, MYSQL_PORT, DB_PREFIX_OVERRIDE (restore as <prefix>_identity ... for a dry run).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; [ -f "$HERE/../.env.local" ] && { set -a; . "$HERE/../.env.local"; set +a; }
: "${MYSQL_USER:?}"; : "${MYSQL_PASSWORD:?}"; export MYSQL_PWD="$MYSQL_PASSWORD"
MODE="${1:-full}"; H=(-h"${MYSQL_HOST:-127.0.0.1}" -P"${MYSQL_PORT:-3306}" -u"$MYSQL_USER")
DIR="$HERE/full-dump"; [ "$MODE" = schema ] && DIR="$HERE/schema"; [ "$MODE" = data ] && DIR="$HERE/data"
for db in identity customer catalog inventory cart order payment shipping notification review; do
  f="$DIR/ecom_$db.sql"; target="ecom_$db"
  if [ -n "${DB_PREFIX_OVERRIDE:-}" ]; then
    target="${DB_PREFIX_OVERRIDE}_$db"; mysql "${H[@]}" -e "CREATE DATABASE IF NOT EXISTS \`$target\` CHARACTER SET utf8mb4"
    if [ "$MODE" = data ]; then sed "s/\`ecom_$db\`/\`$target\`/g" "$f" | mysql "${H[@]}" "$target"; else sed "s/\`ecom_$db\`/\`$target\`/g" "$f" | mysql "${H[@]}"; fi
  elif [ "$MODE" = data ]; then mysql "${H[@]}" "$target" < "$f"; else mysql "${H[@]}" < "$f"; fi
  echo "restored $target ($MODE)"
done
