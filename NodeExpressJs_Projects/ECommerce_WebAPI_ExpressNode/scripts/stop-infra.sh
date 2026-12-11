#!/usr/bin/env bash
# Stops the broker/cache containers (volumes kept). Stop the services first (scripts/stop-all.sh).
. "$(dirname "$0")/_common.sh"; docker compose -f "$ROOT/infra/docker-compose.yml" stop
