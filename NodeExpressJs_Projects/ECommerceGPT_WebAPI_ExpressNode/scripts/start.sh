#!/usr/bin/env bash
# Starts the API in the background (PID file .run/api.pid, log logs/api.out). Usage: scripts/start.sh
set -u; cd "$(dirname "$0")/.."; mkdir -p .run logs
if [ -f .run/api.pid ] && PID=$(cat .run/api.pid) && [ -d "/proc/$PID" ] && tr '\0' ' ' < "/proc/$PID/cmdline" | grep -q "src/server.js"; then echo "already running (pid $PID)"; exit 0; fi
nohup node src/server.js > logs/api.out 2>&1 < /dev/null &
echo $! > .run/api.pid
PORT=$(grep -E '^PORT=' .env | cut -d= -f2); PORT=${PORT:-24080}
for _ in $(seq 1 60); do curl -fs "http://127.0.0.1:$PORT/health/live" > /dev/null && { echo "started (pid $(cat .run/api.pid)) -> http://127.0.0.1:$PORT  docs: /docs"; exit 0; }; sleep 0.5; done
echo "did not become healthy; see logs/api.out"; tail -20 logs/api.out; exit 1
