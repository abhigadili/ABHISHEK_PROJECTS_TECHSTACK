#!/usr/bin/env bash
# Regenerates database-backups/ from the CURRENT state of the 10 databases:
#   schema/<db>.sql      CREATE DATABASE + tables, views, routines, triggers (no data)
#   data/<db>.sql        data only (INSERTs) for every table
#   full-dump/<db>.sql   complete dump (schema + data), single transaction
. "$(dirname "$0")/_common.sh"
: "${MYSQL_USER:?}"; : "${MYSQL_PASSWORD:?}"; export MYSQL_PWD="$MYSQL_PASSWORD"
OUT="$ROOT/database-backups"; mkdir -p "$OUT/schema" "$OUT/data" "$OUT/full-dump"
H="-h${MYSQL_HOST:-127.0.0.1} -P${MYSQL_PORT:-3306} -u$MYSQL_USER"
for db in identity customer catalog inventory cart order payment shipping notification review; do
  d="ecom_$db"
  mysqldump $H --no-data --routines --triggers --events --databases "$d" 2>/dev/null | sed -E 's/ AUTO_INCREMENT=[0-9]+//' > "$OUT/schema/$d.sql"
  mysqldump $H --no-create-info --skip-triggers --single-transaction --complete-insert "$d" 2>/dev/null > "$OUT/data/$d.sql"
  mysqldump $H --routines --triggers --events --single-transaction --databases "$d" 2>/dev/null > "$OUT/full-dump/$d.sql"
  echo "backed up $d ($(wc -c < "$OUT/full-dump/$d.sql") bytes full dump)"
done
