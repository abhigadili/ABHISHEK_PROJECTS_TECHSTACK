#!/usr/bin/env bash
# Fails when a non-internal backend operation has no real screen (see tools/endpoint-coverage-allowlist.json). Add --json for the full table.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
node tools/check-endpoint-coverage.mjs "$@"
