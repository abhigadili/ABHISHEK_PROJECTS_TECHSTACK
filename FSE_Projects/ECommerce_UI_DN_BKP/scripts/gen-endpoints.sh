#!/usr/bin/env bash
# Regenerates libs/api-contract/src/{endpoints,client}.generated.ts from the running backend's swagger + controller source.
# Needs the backend services up (ports 26101-26110) and the backend repo next to this one (override with BACKEND_DIR).
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
node tools/gen-endpoints.mjs "$@" && node tools/check-endpoint-coverage.mjs
