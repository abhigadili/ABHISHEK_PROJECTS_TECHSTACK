#!/usr/bin/env bash
# Runs every service's migrations (creates the ecomjs_* tables). Idempotent. Requires scripts/db-create.sh and scripts/build-all.sh first.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
for s in $SERVICES; do echo "== migrate $s"; node "services/$s/dist/index.js" migrate || exit 1; done
