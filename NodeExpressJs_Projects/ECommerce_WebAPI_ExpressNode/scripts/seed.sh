#!/usr/bin/env bash
# Seeds reference data: users/roles/OAuth clients (identity), 34 products + categories + brands + coupons (catalog), stock (inventory, via the ProductCreated event),
# demo reviews. Idempotent (skips what exists). Kafka + RabbitMQ must be up (scripts/start-infra.sh) because seeding emits events.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
for s in identity catalog; do echo "== seed $s"; node "services/$s/dist/index.js" seed || exit 1; done
echo "inventory stock and customer profiles are created by the running services from the events; reviews are seeded when the review service starts"
