#!/usr/bin/env bash
# Creates the 10 per-service MySQL databases (utf8mb4) with the credentials in .env.local.
# Schema is created either by the services themselves on first start (EF Core migrations) or by scripts/restore-databases.sh.
. "$(dirname "$0")/_common.sh"
: "${MYSQL_USER:?set MYSQL_USER in .env.local}"; : "${MYSQL_PASSWORD:?set MYSQL_PASSWORD in .env.local}"
export MYSQL_PWD="$MYSQL_PASSWORD"
for db in identity customer catalog inventory cart order payment shipping notification review; do
  mysql -h"${MYSQL_HOST:-127.0.0.1}" -P"${MYSQL_PORT:-3306}" -u"$MYSQL_USER" -e "CREATE DATABASE IF NOT EXISTS ecom_$db CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci" && echo "database ecom_$db ready"
done
