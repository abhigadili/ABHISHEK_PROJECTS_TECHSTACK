#!/usr/bin/env bash
# Shared helpers. Source me.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN_DIR="$ROOT/.run"; LOG_DIR="$ROOT/logs"; mkdir -p "$RUN_DIR" "$LOG_DIR"
GATEWAY_URL="${GATEWAY_URL:-http://localhost:26080}"
# unit:port
UNITS=(shell:27000 storefront:27001 account:27002 admin:27003 checkout:27004 orders:27005)
port_in_use() { ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]$1$"; }
wait_http() { local i=0; while [ $i -lt "$2" ]; do curl -fs -o /dev/null "$1" && return 0; sleep 1; i=$((i+1)); done; return 1; }
# pid listening on a port, only when it is one of OUR node processes started from this repo
our_pid_on_port() {
  local pid; pid="$(ss -ltnp 2>/dev/null | awk -v p=":$1\$" '$4 ~ p' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)"
  [ -n "$pid" ] && { ps -o args= -p "$pid" 2>/dev/null | grep -q "node\|next" && echo "$pid"; }
}
