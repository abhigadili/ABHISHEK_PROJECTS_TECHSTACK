#!/usr/bin/env bash
# Starts Elasticsearch (:29200) + Kibana (:25601) in Docker, waits until healthy, imports the dashboard.
. "$(dirname "$0")/_common.sh"
for p in 29200 25601; do
  if port_in_use $p && ! docker ps --format '{{.Ports}}' | grep -q ":$p->"; then echo "port $p is used by something else - free it first"; exit 1; fi
done
docker compose -f "$ROOT/infra/elk/docker-compose.yml" up -d || exit 1
echo -n "waiting for Elasticsearch"; wait_http http://localhost:29200/_cluster/health 120 && echo " ok" || { echo " TIMEOUT"; exit 1; }
echo -n "waiting for Kibana"; wait_http http://localhost:25601/api/status 180 && echo " ok" || { echo " TIMEOUT"; exit 1; }
curl -fs -X PUT http://localhost:29200/_index_template/ecom-logs -H "Content-Type: application/json" --data-binary @"$ROOT/infra/elk/ecom-logs-template.json" >/dev/null && echo "index template ecom-logs installed (keyword fields, 0 replicas)"
sleep 5; bash "$ROOT/scripts/kibana-import.sh"
echo "Kibana: http://localhost:25601/app/dashboards  (E-Commerce Operations)"
