#!/usr/bin/env bash
# Imports infra/elk/kibana/ecom-dashboard.ndjson (data view, searches, visualizations, "E-Commerce Operations" dashboard). Idempotent (overwrite).
. "$(dirname "$0")/_common.sh"
KIBANA="${KIBANA_URL:-http://localhost:25601}"
i=0; until curl -fs "$KIBANA/api/status" | grep -q '"available"'; do i=$((i+1)); [ $i -gt 60 ] && { echo "Kibana not reachable at $KIBANA"; exit 1; }; sleep 2; done
curl -fs -X POST "$KIBANA/api/saved_objects/_import?overwrite=true" -H "kbn-xsrf: true" --form file=@"$ROOT/infra/elk/kibana/ecom-dashboard.ndjson" | python3 -c 'import sys,json; r=json.load(sys.stdin); print("imported:", r.get("successCount"), "objects; success =", r.get("success")); sys.exit(0 if r.get("success") else 1)'
# make the E-Commerce logs the default data view (Discover opens on it)
curl -fs -X POST "$KIBANA/api/kibana/settings" -H "kbn-xsrf: true" -H "Content-Type: application/json" -d '{"changes":{"defaultIndex":"ecom-logs-dv"}}' >/dev/null && echo "default data view: ecom-logs-*"
echo "Discover (all logs): $KIBANA/app/discover#/view/ecom-all-logs"
echo "Dashboard:           $KIBANA/app/dashboards#/view/ecom-operations"
