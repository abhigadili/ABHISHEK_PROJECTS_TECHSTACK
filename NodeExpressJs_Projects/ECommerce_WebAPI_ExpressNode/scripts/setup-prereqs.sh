#!/usr/bin/env bash
# Checks (and on Ubuntu/Debian can install) the prerequisites: Node 20+, npm, Docker + compose, MySQL client/server, python3, curl, Chrome (screenshots only).
# Usage: scripts/setup-prereqs.sh [--install]     (--install runs apt-get with sudo for what is missing)
ok=1; inst=0; [ "${1:-}" = "--install" ] && inst=1; miss=()
chk() { if command -v "$1" >/dev/null 2>&1; then printf "  OK       %-12s %s\n" "$1" "$("$1" $2 2>&1 | head -1)"; else printf "  MISSING  %s\n" "$1"; miss+=("$3"); ok=0; fi; }
chk node --version nodejs; chk npm --version npm; chk docker --version docker.io; chk mysql --version mysql-client; chk mysqldump --version mysql-client; chk python3 --version python3; chk curl --version curl
node -e 'process.exit(Number(process.versions.node.split(".")[0])>=20?0:1)' 2>/dev/null || { echo "  Node 20+ required (nvm install 20)"; ok=0; }
docker compose version >/dev/null 2>&1 && echo "  OK       docker compose" || { echo "  MISSING  docker compose plugin (docker-compose-plugin)"; ok=0; }
(ss -ltn 2>/dev/null | grep -q ':3306 ') && echo "  OK       MySQL listening on 3306" || { echo "  MISSING  MySQL server on :3306 (apt install mysql-server)"; ok=0; }
[ -x /usr/bin/google-chrome ] && echo "  OK       google-chrome (optional, screenshots)" || echo "  optional google-chrome not found (only scripts/screenshots.mjs needs it)"
if [ $ok -eq 0 ] && [ $inst -eq 1 ] && [ ${#miss[@]} -gt 0 ]; then sudo apt-get update && sudo apt-get install -y "${miss[@]}"; fi
[ $ok -eq 1 ] && echo "prerequisites OK" || { echo "some prerequisites are missing (see above)"; exit 1; }
