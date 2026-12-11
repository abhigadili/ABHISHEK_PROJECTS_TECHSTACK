
#!/bin/bash

set -o pipefail

BACKUP_DIR="$HOME/mysql-backups"
DB_LOGIN_PATH="backup"

mkdir -p "$BACKUP_DIR"

echo "Getting available databases..."

mapfile -t DATABASES < <(
  mysql --login-path="$DB_LOGIN_PATH" \
    --batch --skip-column-names \
    -e "SHOW DATABASES;" |
    grep -Ev "^(information_schema|performance_schema|mysql|sys)$"
)

if [ ${#DATABASES[@]} -eq 0 ]; then
    echo "No accessible application databases found."
    exit 1
fi

echo "Found ${#DATABASES[@]} databases."

for DB in "${DATABASES[@]}"; do

    echo "Backing up: $DB"

    OUTPUT_FILE="$BACKUP_DIR/${DB}.sql"
    TEMP_FILE="${OUTPUT_FILE}.tmp"

    if mysqldump --login-path="$DB_LOGIN_PATH" \
        --databases "$DB" \
        --routines \
        --triggers \
        --events \
        --single-transaction \
        --hex-blob \
        > "$TEMP_FILE"; then

        mv "$TEMP_FILE" "$OUTPUT_FILE"
        echo "SUCCESS: $DB"

    else
        rm -f "$TEMP_FILE"
        echo "FAILED: $DB"
    fi

done

echo ""
echo "Database backup process completed."
echo "Backup location: $BACKUP_DIR"

