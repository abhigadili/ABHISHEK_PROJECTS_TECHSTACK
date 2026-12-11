The backup and restore scripts live in `../../scripts/`:

* `scripts/backup-db.sh`  - writes `schema/`, `data/`, `full/` and `full/all-databases.sql`
* `scripts/restore-db.sh <service> [--verify] [--in-place]` - restores one service database (default: into a temporary `ecomjs_restore_check_*` database)

See `docs/*_Database_Guide_And_Backups.md`.
