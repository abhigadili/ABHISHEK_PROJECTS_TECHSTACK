#!/usr/bin/env bash
# Shared helpers for the ecom scripts. Source me.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
RUN_DIR="$ROOT/.run"; LOG_DIR="$ROOT/logs"; mkdir -p "$RUN_DIR" "$LOG_DIR"
if [ -f "$ROOT/.env.local" ]; then set -a; . "$ROOT/.env.local"; set +a; fi

# name:port  (gateway first so it is last to be marked healthy; order does not matter for startup)
SERVICES=(Identity:26101 Customer:26102 Catalog:26103 Inventory:26104 Cart:26105 Order:26106 Payment:26107 Shipping:26108 Notification:26109 Review:26110)
GATEWAY_PORT=26080

svc_dir() { echo "$ROOT/src/Services/$1/ECom.$1.Api"; }

port_in_use() { ss -ltn 2>/dev/null | awk '{print $4}' | grep -qE "[:.]$1$"; }

start_dll() {   # $1=name $2=project dir $3=dll name $4=port
  local name="$1" dir="$2" dll="$3" port="$4"
  if port_in_use "$port"; then echo "  $name: port $port already in use - not starting a second copy (run scripts/stop-all.sh first)"; return; fi
  ( cd "$dir" && ASPNETCORE_ENVIRONMENT=Development nohup dotnet "bin/Debug/net8.0/$dll" > "$LOG_DIR/$name.log" 2>&1 < /dev/null & echo $! > "$RUN_DIR/$name.pid" )
}

wait_http() {   # $1=url $2=seconds
  local i=0; while [ $i -lt "$2" ]; do curl -fs -o /dev/null "$1" && return 0; sleep 1; i=$((i+1)); done; return 1
}

# pid listening on a TCP port, but only if it is one of OUR dotnet service processes
our_pid_on_port() {
  local pid; pid="$(ss -ltnp 2>/dev/null | awk -v p=":$1\$" '$4 ~ p' | grep -o 'pid=[0-9]*' | head -1 | cut -d= -f2)"
  [ -n "$pid" ] && ps -o args= -p "$pid" 2>/dev/null | grep -q "ECom\..*\.Api\.dll" && echo "$pid"
}
