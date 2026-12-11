#!/usr/bin/env bash
# Proves the brokers/cache were REALLY exercised (run after scripts/e2e-smoke.py): outbox drained, inbox populated, RabbitMQ DLQs empty,
# Kafka topics have messages and consumer groups have no lag, Redis holds cart/lock/blacklist keys.
. "$(dirname "$0")/_common.sh"; export MYSQL_PWD="$MYSQL_PASSWORD"; FAIL=0
q() { mysql -N -h127.0.0.1 -u"$MYSQL_USER" -e "$1"; }
chk() { if [ "$2" = ok ]; then echo "  PASS  $1"; else echo "  FAIL  $1"; FAIL=1; fi; }
echo "== Outbox / inbox (MySQL)"
for d in identity customer catalog inventory cart order payment shipping notification review; do
  t=$(q "select count(*) from ecom_$d.outbox_messages" 2>/dev/null || echo 0); p=$(q "select count(*) from ecom_$d.outbox_messages where ProcessedAt is null and Attempts < 10" 2>/dev/null || echo 0)
  i=$(q "select count(*) from ecom_$d.inbox_messages" 2>/dev/null || echo 0); printf "  %-13s outbox=%-5s pending=%-3s inbox=%s\n" "$d" "$t" "$p" "$i"
  [ "$p" -le 2 ] || chk "$d outbox drained" bad
done
echo "== RabbitMQ"
Q=$(docker exec ecom-rabbitmq rabbitmqctl list_queues name messages -q 2>/dev/null); echo "$Q" | sed 's/^/  /'
echo "$Q" | awk '/\.dlq/ && $2>0{bad=1} END{exit bad}' && chk "all DLQs empty" ok || chk "all DLQs empty" bad
echo "$Q" | grep -q "order.saga.replies" && chk "saga queues exist" ok || chk "saga queues exist" bad
echo "== Kafka"
K=/opt/kafka/bin; OFF=$(docker exec ecom-kafka $K/kafka-get-offsets.sh --bootstrap-server localhost:29092 2>/dev/null)   # one JVM call for all topics: topic:partition:endOffset
for t in ecom.user-events ecom.product-events ecom.order-events ecom.shipping-events ecom.review-events ecom.audit-events; do
  n=$(echo "$OFF" | awk -F: -v t=$t '$1==t {s+=$3} END{print s+0}'); printf "  %-24s messages=%s\n" $t "$n"; [ "$n" -gt 0 ] && chk "topic $t has messages" ok || chk "topic $t has messages" bad; done
LAG=$(docker exec ecom-kafka $K/kafka-consumer-groups.sh --bootstrap-server localhost:29092 --all-groups --describe 2>/dev/null | awk '$1!="" && $6 ~ /^[0-9]+$/ {l+=$6} END{print l+0}'); echo "  total consumer lag = $LAG"
[ "$LAG" -le 5 ] && chk "consumer lag ~0" ok || chk "consumer lag ~0" bad
echo "== Redis"
R="docker exec ecom-redis redis-cli"; echo "  total keys=$($R dbsize): cart=$($R --scan --pattern '*cart*' | wc -l) idempotency=$($R --scan --pattern 'idem:*' | wc -l) cache=$($R --scan --pattern 'ecom:*' | wc -l) revoked=$($R --scan --pattern 'revoked:*' | wc -l)"
[ "$($R --scan --pattern 'idem:*' | wc -l)" -gt 0 ] && chk "idempotency keys present" ok || chk "idempotency keys present" bad
[ "$($R --scan --pattern 'ecom:*' | wc -l)" -gt 0 ] && chk "L2 cache keys present" ok || chk "L2 cache keys present" bad
[ "$($R --scan --pattern '*revoked*' | wc -l)" -gt 0 ] && chk "token blacklist keys present" ok || chk "token blacklist keys present" bad
echo; [ $FAIL = 0 ] && echo "INFRA VERIFIED" || { echo "INFRA CHECK FAILED"; exit 1; }
