#!/usr/bin/env bash
# Backs up the ten ecomjs_* databases into database-backups/: schema/ (structure only), data/ (rows only), full/ (structure + rows, one file per DB)
# and full/all-databases.sql (one combined file). Only ecomjs_ databases are dumped; other databases on the server are never touched.
# Usage: scripts/backup-db.sh
. "$(dirname "$0")/_common.sh"; B="$ROOT/database-backups"; mkdir -p "$B"/{schema,data,full}
export MYSQL_PWD="$MYSQL_PASSWORD"; D=(mysqldump -h "$MYSQL_HOST" -P "$MYSQL_PORT" -u "$MYSQL_USER" --single-transaction --routines --triggers --set-gtid-purged=OFF --column-statistics=0 --no-tablespaces)
: > "$B/full/all-databases.sql"
for s in $SERVICES; do
  db="ecomjs_$s"
  "${D[@]}" --no-data --skip-comments --databases "$db" > "$B/schema/$db.schema.sql"
  "${D[@]}" --no-create-info --skip-triggers --complete-insert --skip-comments --databases "$db" > "$B/data/$db.data.sql"
  "${D[@]}" --databases "$db" > "$B/full/$db.full.sql"
  cat "$B/full/$db.full.sql" >> "$B/full/all-databases.sql"
  printf "%-22s schema %6s B  data %8s B  full %8s B\n" "$db" "$(stat -c%s "$B/schema/$db.schema.sql")" "$(stat -c%s "$B/data/$db.data.sql")" "$(stat -c%s "$B/full/$db.full.sql")"
done
echo "backup finished: $B  ($(date -u +%FT%TZ))"
