#!/usr/bin/env bash
# Restores one database dump. By default the dump is loaded into a TEMPORARY database named ecomjs_restore_check_<service>_<stamp>
# (safe: the live ecomjs_<service> database is not touched). Use --in-place to restore into the original database (destructive: asks first).
# Usage: scripts/restore-db.sh <service> [--in-place] [--verify]     e.g. scripts/restore-db.sh order --verify
#   --verify : after loading, compares table list + row counts of the restored DB with the live DB and prints OK / MISMATCH.
. "$(dirname "$0")/_common.sh"; svc="${1:?service (identity|customer|...)}"; shift || true
inplace=0; verify=0; for a in "$@"; do [ "$a" = "--in-place" ] && inplace=1; [ "$a" = "--verify" ] && verify=1; done
src="$ROOT/database-backups/full/ecomjs_$svc.full.sql"; [ -f "$src" ] || { echo "missing $src (run scripts/backup-db.sh)"; exit 1; }
live="ecomjs_$svc"
if [ $inplace -eq 1 ]; then
  read -r -p "This OVERWRITES database $live. Type the database name to continue: " c; [ "$c" = "$live" ] || { echo aborted; exit 1; }
  mysql_cli < "$src"; echo "restored $live in place"; exit 0
fi
tmp="ecomjs_restore_check_${svc}_$(date +%H%M%S)"
mysql_cli -e "CREATE DATABASE \`$tmp\`"
sed -e "s/\`$live\`/\`$tmp\`/g" "$src" | mysql_cli "$tmp"      # rewrite CREATE DATABASE / USE so the live database is untouched
echo "restored into temporary database $tmp"
if [ $verify -eq 1 ]; then
  q="SELECT table_name, table_rows FROM information_schema.tables WHERE table_schema='%s' AND table_type='BASE TABLE' ORDER BY table_name"
  bad=0
  for t in $(mysql_cli -N -e "SELECT table_name FROM information_schema.tables WHERE table_schema='$live' AND table_type='BASE TABLE' ORDER BY 1"); do
    a=$(mysql_cli -N -e "SELECT COUNT(*) FROM \`$live\`.\`$t\`"); b=$(mysql_cli -N -e "SELECT COUNT(*) FROM \`$tmp\`.\`$t\`" 2>/dev/null || echo MISSING)
    [ "$a" = "$b" ] || { echo "MISMATCH $t live=$a restored=$b"; bad=1; }
  done
  [ $bad -eq 0 ] && echo "VERIFY OK: every table of $live exists in $tmp with the same row count" || exit 1
fi
echo "drop the temporary database when done:  DROP DATABASE \`$tmp\`;"
