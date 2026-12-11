#!/usr/bin/env bash
# Installs npm dependencies (applies patches/ through postinstall). Re-run after pulling.
. "$(dirname "$0")/_common.sh"; cd "$ROOT"
bash "$ROOT/scripts/setup-prereqs.sh" || { echo "fix the missing prerequisites first"; exit 1; }
echo "==> npm install (log: logs/npm-install.log)"
npm install --no-audit --no-fund --legacy-peer-deps > "$LOG_DIR/npm-install.log" 2>&1 < /dev/null || { tail -30 "$LOG_DIR/npm-install.log"; exit 1; }
node -e "console.log('installed:', require('webpack/package.json').name, require('webpack/package.json').version, '(must be 5.105.0)')"
