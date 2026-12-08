#!/bin/bash
# Runs the real rcx-bp-middleware app via `mvn spring-boot:run` in the
# FOREGROUND, so you can watch its live console log as Outpost hits the
# create/update/delete-activity-hook endpoints.
#
# Run directly (not sourced) - it's meant to occupy its own terminal tab:
#   ./run-bp-middleware.sh
#
# Ctrl+C stops it. Assumes the shared Docker infra (Mongo/Kafka/RabbitMQ) is
# already up - run setup-ahr-demo.sh first if it isn't.
#
# Requires the app's own SSL certs to already be trusted against the live
# Mongo/Kafka containers (uses build/ssl_create/ssl - the same currently-active
# cert source as everything else in this demo, NOT the older per-service
# build/java-bp-middleware copy, which is stale).

set -uo pipefail

SSL_DIR="/home/agadili/rcx/rcx-devops/docker/build/ssl_create/ssl"
BP_DIR="/home/agadili/rcx/middleware/rcx-bp-middleware"

_bp_port_open() {
  (exec 3<>"/dev/tcp/$1/$2") 2>/dev/null
  local result=$?
  exec 3>&- 2>/dev/null
  return $result
}

echo "== Checking shared infra (Mongo/Kafka/RabbitMQ) =="
missing=0
_bp_port_open localhost 27017 || { echo "  Mongo (27017) not reachable"; missing=1; }
_bp_port_open localhost 9092  || { echo "  Kafka (9092) not reachable"; missing=1; }
_bp_port_open localhost 5672  || { echo "  RabbitMQ (5672) not reachable"; missing=1; }
if [ "$missing" -eq 1 ]; then
  echo ""
  echo "Shared infra isn't fully up. Bring it up first, e.g.:"
  echo "  source /home/agadili/Documents/Hookdeck_15072026/setup-ahr-demo.sh"
  exit 1
fi
echo "  all reachable"

for f in "$SSL_DIR/kafka-client-truststore.jks" "$SSL_DIR/kafka-client-keystore.jks" \
         "$SSL_DIR/mongo.client.truststore.jks" "$SSL_DIR/mongo.client.keystore.jks"; do
  if [ ! -f "$f" ]; then
    echo "Missing SSL file: $f"
    exit 1
  fi
done

echo "== Environment =="
export SERVER_PORT=9043
export ACTUATOR_USERNAME=admin
export ACTUATOR_PASSWORD=admin
export KAFKA_ADDRESS=kafka:9092
export KAFKA_SECURITY_PROTOCOL=SSL
export KAFKA_TRUSTSTORE_LOCATION="file:${SSL_DIR}/kafka-client-truststore.jks"
export KAFKA_TRUSTSTORE_PASSWORD=rcxdev
export KAFKA_KEYSTORE_LOCATION="file:${SSL_DIR}/kafka-client-keystore.jks"
export KAFKA_KEYSTORE_PASSWORD=rcxdev
export COMPQ_TOPIC_NAME=bp-compq
export MIDDLEWARE_EVENTS_KAFKA_TOPIC_NAME=bp-middleware-events
export NON_MEMBERS_TOPIC_NAME=bp-non-members
export NON_MEMBERS_KAFKA_DISABLED=true
export POS_TRANSACTIONS_TOPIC_NAME=bp-pos-transactions
export AVAILABILITY_ZONE=local
export RCX_BASEURL=http://localhost:3000
export RCX_CRUD_USERNAME="bp/admin"
export RCX_CRUD_PASSWORD="Password1"
export RCX_USERNAME="bp/admin"
export RCX_PASSWORD="Password1"
export OKTA_CRUD_URL=http://localhost:3000
export RCX_USE_APP_TOKEN=false
export MONGO_DB_URL="mongodb://test:rcxdev@rcx-mongo:27017/rcx_bp_middleware?authSource=test&directConnection=true"
export MONGO_SSL_ENABLED=true
export MONGO_TRUSTSTORE_PASS=rcxdev
export MONGO_KEYSTORE_PASS=rcxdev
export MONGO_TRUSTSTORE_LOCATION="${SSL_DIR}/mongo.client.truststore.jks"
export MONGO_KEYSTORE_LOCATION="${SSL_DIR}/mongo.client.keystore.jks"
export MONGO_TRUSTSTORE_TYPE=JKS
export MONGO_KEYSTORE_TYPE=JKS
export PROGRAM_ID=63c701cbc637c8002774a430
export USER_ID=603d0875be9b9d0230873713
export KROGER_ENABLED=false
export KROGER_SERVICE_URL=http://localhost:9999
export KROGER_USERNAME=local-dummy
export KROGER_PASSWORD=local-dummy
export KROGER_AUTHENTICATION_ENABLED=false
unset BUFFER_PHASE_START 2>/dev/null
unset RCX_BUFFER_ENABLED 2>/dev/null

echo "  HTTP port : $SERVER_PORT"
echo "  Kafka     : $KAFKA_ADDRESS ($KAFKA_SECURITY_PROTOCOL)"
echo "  Mongo DB  : rcx_bp_middleware (directConnection, TLS)"
echo ""
echo "== Starting rcx-bp-middleware (mvn spring-boot:run) - Ctrl+C to stop =="
echo ""

cd "$BP_DIR"

mvn -o spring-boot:run -Dspring-boot.run.jvmArguments="\
-DLOG_LEVEL=INFO \
-Dmanagement.health.binders.enabled=false \
-Dmanagement.health.kafka.enabled=false \
-Dmanagement.endpoint.health.show-details=always \
-Dmiddleware.tcpPort=9998 \
-Dbuffer.phase.FINAL=2020-01-01T00:00:00Z \
-Djavax.net.ssl.trustStore=${SSL_DIR}/mongo.client.truststore.jks \
-Djavax.net.ssl.trustStorePassword=rcxdev \
-Djavax.net.ssl.keyStore=${SSL_DIR}/mongo.client.keystore.jks \
-Djavax.net.ssl.keyStorePassword=rcxdev \
-Dspring.profiles.active=local"
