#!/usr/bin/env bash
# Stops the infra containers (data in them is disposable). Add -v to also delete their volumes.
. "$(dirname "$0")/_common.sh"
docker compose -f "$ROOT/infra/docker-compose.yml" down "$@"
