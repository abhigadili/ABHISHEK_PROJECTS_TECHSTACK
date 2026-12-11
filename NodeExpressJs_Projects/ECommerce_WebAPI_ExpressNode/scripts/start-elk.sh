#!/usr/bin/env bash
# Starts Elasticsearch (:28200), Kibana (:28601) and Grafana (:23000) in Docker (LOGS only), waits until healthy, installs the index template,
# imports the Kibana saved objects. Grafana is provisioned from infra/elk/grafana (datasource + "E-Commerce Node - Logs" dashboard).
. "$(dirname "$0")/_common.sh"
docker compose -f "$ROOT/infra/elk/docker-compose.yml" up -d || exit 1
w() { local i=0; until curl -fs "$1" >/dev/null 2>&1; do i=$((i+1)); [ $i -gt "$2" ] && return 1; sleep 2; done; }
echo -n "waiting for Elasticsearch"; w http://localhost:28200/_cluster/health 60 && echo " ok" || { echo " TIMEOUT"; exit 1; }
curl -fs -X PUT http://localhost:28200/_index_template/ecomjs-logs -H 'Content-Type: application/json' --data-binary @"$ROOT/infra/elk/ecomjs-logs-template.json" >/dev/null && echo "index template ecomjs-logs installed"
echo -n "waiting for Kibana"; w http://localhost:28601/api/status 90 && echo " ok" || { echo " TIMEOUT"; exit 1; }
bash "$ROOT/scripts/kibana-import.sh"
echo -n "waiting for Grafana"; w http://localhost:23000/api/health 45 && echo " ok" || echo " (not ready)"
echo "Kibana:  http://localhost:28601/app/dashboards#/view/ecomjs-operations"; echo "Grafana: http://localhost:23000/d/ecomjs-logs  (admin/admin, anonymous viewer enabled)"
