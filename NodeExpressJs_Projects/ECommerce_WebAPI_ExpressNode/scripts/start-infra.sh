#!/usr/bin/env bash
# Starts Redis :23379, RabbitMQ :23672 (UI :23673) and Kafka :23092 in Docker and waits until each answers.
. "$(dirname "$0")/_common.sh"
docker compose -f "$ROOT/infra/docker-compose.yml" up -d || exit 1
w() { local i=0; until eval "$2" >/dev/null 2>&1; do i=$((i+1)); [ $i -gt 60 ] && { echo "$1 TIMEOUT"; exit 1; }; sleep 2; done; echo "$1 ready"; }
w redis "docker exec ecomjs-redis redis-cli ping | grep -q PONG"
w rabbitmq "docker exec ecomjs-rabbitmq rabbitmq-diagnostics -q ping"
w kafka "(echo > /dev/tcp/127.0.0.1/23092)"
