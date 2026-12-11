#!/usr/bin/env bash
# Starts Redis (:26379), RabbitMQ (:26672, UI :26673) and Kafka KRaft (:26092) with Docker Compose and waits until they answer.
. "$(dirname "$0")/_common.sh"
docker compose -f "$ROOT/infra/docker-compose.yml" up -d || exit 1
echo "waiting for Redis ..."; for i in $(seq 1 30); do docker exec ecom-redis redis-cli ping 2>/dev/null | grep -q PONG && break; sleep 1; done
echo "waiting for RabbitMQ ..."; for i in $(seq 1 60); do docker exec ecom-rabbitmq rabbitmq-diagnostics -q ping >/dev/null 2>&1 && break; sleep 2; done
echo "waiting for Kafka ..."; for i in $(seq 1 60); do docker exec ecom-kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:29092 --list >/dev/null 2>&1 && break; sleep 2; done
echo "Infra ready (Kafka topics + RabbitMQ queues are created by the services themselves on first start)."
echo "RabbitMQ UI: http://localhost:26673  (guest/guest)"
