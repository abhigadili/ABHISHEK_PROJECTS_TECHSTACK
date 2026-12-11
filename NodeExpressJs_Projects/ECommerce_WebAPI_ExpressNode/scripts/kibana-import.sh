#!/usr/bin/env bash
# Imports infra/elk/kibana/ecomjs-dashboard.ndjson (data view, "All logs" saved search, visualizations, dashboard "E-Commerce Node Operations"). Idempotent.
. "$(dirname "$0")/_common.sh"; KIBANA="${KIBANA_URL:-http://localhost:28601}"
i=0; until curl -fs "$KIBANA/api/status" | grep -q '"available"'; do i=$((i+1)); [ $i -gt 60 ] && { echo "Kibana not reachable at $KIBANA"; exit 1; }; sleep 2; done
curl -fs -X POST "$KIBANA/api/saved_objects/_import?overwrite=true" -H "kbn-xsrf: true" --form file=@"$ROOT/infra/elk/kibana/ecomjs-dashboard.ndjson" | python3 -c 'import sys,json; r=json.load(sys.stdin); print("imported", r.get("successCount"), "objects; errors:", r.get("errors", []))'
curl -fs -X POST "$KIBANA/api/kibana/settings" -H "kbn-xsrf: true" -H "Content-Type: application/json" -d '{"changes":{"defaultIndex":"ecomjs-logs-dv"}}' >/dev/null && echo "default data view: ecomjs-logs-*"
echo "Discover (all logs): $KIBANA/app/discover#/view/ecomjs-all-logs"; echo "Dashboard:           $KIBANA/app/dashboards#/view/ecomjs-operations"
