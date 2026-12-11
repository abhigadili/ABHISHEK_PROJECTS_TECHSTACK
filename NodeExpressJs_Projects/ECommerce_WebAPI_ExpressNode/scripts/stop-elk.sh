#!/usr/bin/env bash
# Stops the logs stack (data volume kept). The Node services keep running: logging to Elasticsearch is failure tolerant.
. "$(dirname "$0")/_common.sh"; docker compose -f "$ROOT/infra/elk/docker-compose.yml" stop
