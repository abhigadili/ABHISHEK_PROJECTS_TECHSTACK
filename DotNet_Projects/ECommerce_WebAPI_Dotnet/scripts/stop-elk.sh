#!/usr/bin/env bash
# Stops Elasticsearch + Kibana. Services keep running (logs are then only on the console / logs/*.log). Add -v to delete the stored logs.
. "$(dirname "$0")/_common.sh"
docker compose -f "$ROOT/infra/elk/docker-compose.yml" down "$@"
