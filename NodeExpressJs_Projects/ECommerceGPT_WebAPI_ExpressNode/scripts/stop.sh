#!/usr/bin/env bash
# Graceful stop (SIGTERM -> the app drains HTTP, closes brokers and DB pools). Only signals the PID recorded by start.sh after verifying its command line.
set -u; cd "$(dirname "$0")/.."
[ -f .run/api.pid ] || { echo "not running (no pid file)"; exit 0; }
PID=$(cat .run/api.pid)
if [ -d "/proc/$PID" ] && tr '\0' ' ' < "/proc/$PID/cmdline" | grep -q "src/server.js"; then kill -TERM "$PID"; for _ in $(seq 1 30); do [ -d "/proc/$PID" ] || break; sleep 0.5; done; [ -d "/proc/$PID" ] && { echo "still running after 15s"; exit 1; }; echo "stopped"; else echo "pid $PID is not the API (stale pid file)"; fi
rm -f .run/api.pid
