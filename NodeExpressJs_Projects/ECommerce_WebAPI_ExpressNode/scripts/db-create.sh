#!/usr/bin/env bash
# Creates the ten ecomjs_* databases. REFUSES to create/alter anything that does not start with "ecomjs_".
. "$(dirname "$0")/_common.sh"
: "${MYSQL_USER:?set MYSQL_USER in .env}"
echo "Existing databases (not touched):"; mysql_cli -N -e "SHOW DATABASES" | grep -vE "^(information_schema|performance_schema|mysql|sys)$" | sed 's/^/  - /'
for s in $SERVICES; do
  db="ecomjs_$s"; case "$db" in ecomjs_*) ;; *) echo "refusing $db"; exit 1;; esac
  mysql_cli -e "CREATE DATABASE IF NOT EXISTS \`$db\` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci" && echo "ready: $db"
done
