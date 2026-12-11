#!/usr/bin/env bash
# npm install for the whole workspace, creates .env from .env.example when missing, generates the JWT signing keys.
. "$(dirname "$0")/_common.sh" 2>/dev/null || true; ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
[ -f .env ] || { cp .env.example .env; chmod 600 .env; echo "created .env from .env.example - EDIT MYSQL_USER / MYSQL_PASSWORD before continuing"; }
npm install --no-audit --no-fund && bash scripts/gen-keys.sh
