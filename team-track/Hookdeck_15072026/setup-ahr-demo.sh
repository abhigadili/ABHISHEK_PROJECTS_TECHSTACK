#!/bin/bash
# Activity CRUD -> Outpost demo: full environment bring-up, from a machine
# restart with no containers running, through a real running server with a
# valid auth token exported as $AHR_DEMO_TOKEN.
#
# MUST be run with `source`, not executed directly, so the final
# `export AHR_DEMO_TOKEN=...` lands in your interactive shell:
#
#   source setup-ahr-demo.sh
#   . setup-ahr-demo.sh
#
# Safe to re-run: every step checks current state first and skips work
# that's already done. Never uses `exit` or `set -e` (this script is meant
# to be sourced - either of those would kill your terminal on failure).

_ahr_port_open() {
  # Usage: _ahr_port_open host port  -- bash-native TCP check, no nc dependency.
  (exec 3<>"/dev/tcp/$1/$2") 2>/dev/null
  local result=$?
  exec 3>&- 2>/dev/null
  return $result
}

_ahr_demo_main() {
  local SCRIPT_DIR
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  local SCRATCH_DIR="$HOME/rcx-demo-scratch"
  local CONFIG_SCRATCH="$SCRATCH_DIR/ahr-config-scratch"

  echo "== Step 1/8: Mongo replica set + RabbitMQ =="
  # Checked by port, not container name: a prior interrupted `compose up`
  # recreate can leave a mongo container running under a hash-prefixed name
  # (e.g. af926ad0ddff_mongors1n1 instead of mongors1n1) even though it's
  # perfectly healthy - name-matching would wrongly think it's down and
  # retrigger a conflicting recreate. Port reachability is what actually matters.
  if _ahr_port_open localhost 27017 && _ahr_port_open localhost 27018 && \
     _ahr_port_open localhost 27019 && _ahr_port_open localhost 5672; then
    echo "  already up, skipping"
  else
    (cd /home/agadili/rcx/rcx-devops/docker && \
      docker compose -f backend-multi.yml -f mep-single.yml -f docker-compose-multi.yml -f mongo-multi.yml -f local.yml \
        up -d rcx-mongo mongors1n1 mongors2n1 rabbitmq) || { echo "  FAILED to start Mongo/RabbitMQ"; return 1; }
  fi

  echo "== Step 2/8: Outpost stack =="
  if _ahr_port_open localhost 3333; then
    echo "  already up, skipping"
  else
    (cd /home/agadili/rcx/rcx-outpost/examples/docker-compose && \
      docker compose -f compose.yml -f compose-rabbitmq.yml -f compose-postgres.yml up -d) || { echo "  FAILED to start Outpost"; return 1; }
  fi

  echo "== Step 3/8: Webhook receiver =="
  if _ahr_port_open localhost 8000; then
    echo "  already up, skipping"
  else
    docker start rcx-webhook-receiver 2>/dev/null || \
    docker run -d --name rcx-webhook-receiver \
      --network outpost-example_default \
      -p 8000:8000 \
      -v /home/agadili/rcx/rcx-outpost/examples/docker-compose/webhook_receiver.py:/app/receiver.py:ro \
      python:3-alpine python /app/receiver.py || { echo "  FAILED to start webhook receiver"; return 1; }
  fi

  echo "== Step 4/8: Waiting for Outpost health =="
  local tries=0
  until curl -sS -o /dev/null -w '' http://localhost:3333/api/v1/healthz --connect-timeout 2 2>/dev/null; do
    tries=$((tries+1))
    if [ "$tries" -gt 40 ]; then echo "  TIMED OUT waiting for Outpost"; return 1; fi
    sleep 2
  done
  echo "  Outpost is responding"

  echo "== Steps 5-7/8: App build + container =="
  # If ahr-live-demo is already running AND healthy, skip build/config-copy/
  # recreate entirely - that recreate (kill + fresh ~30-60s boot) was the
  # actual slow part on a re-run, not the mongo/outpost checks above (those
  # already skip cleanly). Rebuilding a jar the running container can't even
  # pick up without a restart, and restarting a container that's already fine,
  # both waste time for nothing. Force a real rebuild+restart with:
  #   AHR_FORCE_REBUILD=1 source setup-ahr-demo.sh
  if [ -z "$AHR_FORCE_REBUILD" ] && docker ps --format '{{.Names}}' | grep -qx ahr-live-demo && \
     curl -sS http://admin:admin@localhost:9091/actuator/health --connect-timeout 2 2>/dev/null | grep -q '"UP"'; then
    echo "  ahr-live-demo already running and healthy - skipping build/copy/restart"
    echo "  (set AHR_FORCE_REBUILD=1 before sourcing to force a fresh build+restart, e.g. after code changes)"
  else
    echo "  -- building the app jar --"
    (cd /home/agadili/rcx/rcx-activity-history-rest && mvn -o -q package -DskipTests) || { echo "  BUILD FAILED"; return 1; }
    echo "  build OK"

    echo "  -- writable config repo copy --"
    rm -rf "$CONFIG_SCRATCH"
    mkdir -p "$SCRATCH_DIR"
    cp -r /home/agadili/rcx/rcx-activity-history-config "$CONFIG_SCRATCH" || { echo "  FAILED to copy config repo"; return 1; }
    chmod -R 777 "$CONFIG_SCRATCH"
    echo "  ready at $CONFIG_SCRATCH"

    echo "  -- (re)creating the real server container --"
    docker rm -f ahr-live-demo >/dev/null 2>&1
    docker run -d --name ahr-live-demo \
      --network docker_default \
      -p 9091:9091 \
      -v /home/agadili/rcx/rcx-activity-history-rest:/home/rcx/rcx-activity-history-rest \
      -v "$CONFIG_SCRATCH":/home/rcx/rcx-activity-history-config \
      -v /home/agadili/rcx/rcx-devops/docker/build/ssl_create/ssl:/certs:ro \
      -e MAX_WAIT=60 \
      -e PROFILE=local \
      -e GIT_URI="file:///home/rcx/rcx-activity-history-config" \
      -e GIT_BRANCH=develop \
      -e ACTIVITY_HISTORY_REST_PORT=9091 \
      -e ACTUATOR_USERNAME=admin \
      -e ACTUATOR_PASSWORD=admin \
      -e RCX_BASEURL=http://crud:3000 \
      -e RCX_USERNAME=bp/admin \
      -e RCX_PASSWORD=Password1 \
      -e DB_URL="mongodb://test:rcxdev@rcx-mongo:27017,mongors1n1:27017,mongors2n1:27017/activity?replicaSet=rs0" \
      -e MONGO_SSL_ENABLED=true \
      -e MONGO_TRUSTSTORE_LOCATION=/certs/mongo.client.truststore.jks \
      -e MONGO_TRUSTSTORE_PASS=rcxdev \
      -e MONGO_KEYSTORE_LOCATION=/certs/mongo.client.keystore.jks \
      -e MONGO_KEYSTORE_PASS=rcxdev \
      -e KAFKA_ADDRESS=kafka:9092 \
      -e KAFKA_CONSUMER_GROUP_ID=activityHistoryRestCloudBus-consumer-group \
      -e SPRING_CLOUD_BUS_ENABLED=false \
      -e RABBITMQ_SSL_ENABLED=false \
      -e RABBITMQ_HOST=rabbitmq \
      -e RABBITMQ_PORT=5672 \
      -e RABBITMQ_VHOST=/ \
      -e RCX_ACTIVITY_OUTPOST_ENABLED=true \
      -e RCX_ACTIVITY_OUTPOST_BASEURL=http://api:3333 \
      -e RCX_ACTIVITY_OUTPOST_APIKEY=rcx-local-dev-api-key-2026 \
      -e JAVA_OPTS="-Xms256m -Xmx768m" \
      rcx-activity-history-rest:latest >/dev/null || { echo "  FAILED to start ahr-live-demo"; return 1; }

    docker network connect outpost-example_default ahr-live-demo 2>/dev/null

    echo "  waiting for /actuator/health to report UP (this can take ~30s, log output is expected to be silent - that's normal, LOG_LEVEL defaults to ERROR)..."
    tries=0
    until curl -sS http://admin:admin@localhost:9091/actuator/health --connect-timeout 2 2>/dev/null | grep -q '"UP"'; do
      tries=$((tries+1))
      if [ "$tries" -gt 60 ]; then echo "  TIMED OUT waiting for app health"; return 1; fi
      sleep 3
    done
    echo "  app is UP on http://localhost:9091"
  fi

  echo "== Step 8/8: Generating AHR_DEMO_TOKEN =="
  AHR_DEMO_TOKEN=$(python3 "$SCRIPT_DIR/gen_token.py") || { echo "  FAILED to generate token"; return 1; }
  export AHR_DEMO_TOKEN
  echo "  AHR_DEMO_TOKEN exported (valid ~1 hour from now)."
  echo ""
  echo "Demo environment ready. Try:"
  echo '  curl -sS -w "\nHTTP_STATUS:%{http_code}\n" -X POST http://localhost:9091/api/v1/activities \'
  echo '    -H "Content-Type: application/json" -H "Authorization: Bearer $AHR_DEMO_TOKEN" \'
  echo "    -d '{\"memberId\":\"6fb2a1c39d4f2b0018e4a207\",\"programId\":\"6fb2a1c39d4f2b0018e4a6a0\",\"type\":\"accrual\",\"value\":50,\"currencyCode\":\"USD\"}'"
}

_ahr_demo_main
unset -f _ahr_demo_main
