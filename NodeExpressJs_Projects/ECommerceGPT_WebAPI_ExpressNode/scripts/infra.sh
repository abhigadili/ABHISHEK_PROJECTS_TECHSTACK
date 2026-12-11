#!/usr/bin/env bash
# Infrastructure containers only (Redis, RabbitMQ, Kafka). Usage: scripts/infra.sh up|down|status|logs
set -eu; cd "$(dirname "$0")/.."; C="docker compose -f infra/docker-compose.yml"
case "${1:-status}" in up) $C up -d ;; down) $C down ;; status) $C ps ;; logs) $C logs -f --tail=100 ;; *) echo "usage: $0 up|down|status|logs"; exit 2 ;; esac
