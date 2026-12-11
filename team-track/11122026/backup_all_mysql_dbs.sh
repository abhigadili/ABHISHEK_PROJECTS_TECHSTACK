
#!/bin/bash

# Backup directory
BACKUP_DIR="$HOME/mysql-backups"
mkdir -p "$BACKUP_DIR"

# Database credentials
DB_USER="root"

# Get all databases and exclude MySQL system databases
DATABASES=$(mysql -u "$DB_USER" -p -N -e "SHOW DATABASES;" \
  | grep -Ev "^(information_schema|performance_schema|mysql|sys)$")

# Export each database separately
for DB in $DATABASES; do
    echo "Backing up database: $DB"

    mysqldump -u "$DB_USER" -p \
      --databases "$DB" \
      --routines \
      --triggers \
      --events \
      --single-transaction \
      --hex-blob \
      > "$BACKUP_DIR/${DB}.sql"

    if [ $? -eq 0 ]; then
        echo "SUCCESS: $DB"
    else
        echo "FAILED: $DB"
        rm -f "$BACKUP_DIR/${DB}.sql"
    fi
done

echo "All database backups completed."
echo "Backup location: $BACKUP_DIR"

