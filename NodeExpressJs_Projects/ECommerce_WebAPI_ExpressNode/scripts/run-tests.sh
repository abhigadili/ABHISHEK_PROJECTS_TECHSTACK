#!/usr/bin/env bash
# Type-check + lint + unit tests + integration tests (real MySQL, database ecomjs_test_order). Does not need the services running.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
echo "== tsc -b"; npx tsc -b --pretty false || exit 1
echo "== eslint"; npx eslint . --ext .ts --max-warnings 0 || exit 1
echo "== tests"; node --test --require ./scripts/ts-register.cjs packages/common/test/*.test.ts services/*/test/*.test.ts
