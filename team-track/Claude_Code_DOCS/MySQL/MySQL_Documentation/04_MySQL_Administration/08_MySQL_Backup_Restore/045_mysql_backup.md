# MySQL Backup

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-backup/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This page is a conceptual introduction to MySQL backups. It sorts backups in two ways: by **what** is copied
(logical vs. physical) and by the **state of the server** while copying (hot vs. cold), and names a tool for each.

## MySQL backup types

- **Physical backup** – a copy of the whole database server, including its data files and configuration files.
- **Logical backup** – a copy of particular databases or tables, expressed as SQL.

### Logical backups
- A logical backup lets you rebuild table structures and data without copying the underlying data files: it
  exports the structure and data as SQL statements.
- `mysqldump`, shipped with every standard MySQL installation, is the common tool for this.
- The resulting file contains `CREATE TABLE` and `INSERT` statements that recreate the tables and their rows.
  (The source says "both tools" here although only `mysqldump` is named.)

Exporting a database to `backup.sql` with `mysqldump`:

```bash
mysqldump -u [username] -p[password] [database_name] > backup.sql
```

Logical backups are flexible, but restoring them can take longer than restoring a physical backup.

### Physical backups
- A physical backup copies the binary data files, giving an exact image of the database at one moment.
- Because of that, it restores faster than a logical backup.
- The tool named for physical backups is **Percona XtraBackup**, a free, open-source backup tool for MySQL.

```bash
xtrabackup --backup --user=[username] --password=[password] --target-dir=/path/to/backup
```

## Hot & cold backups

Backups can also be classified by whether the database is running while the backup happens.

### Hot backups
- Taken while the database is up and serving requests, so users experience little or no interruption.
- Percona XtraBackup can take hot backups: it captures the database without locking tables, keeping the database
  available throughout.

```bash
xtrabackup --backup --user=[username] --password=[password] --target-dir=/path/to/backup
```

### Cold backups
- Taken while the database is offline and no writes can happen, which guarantees a consistent snapshot.
- The source uses `mysqldump` for its cold-backup procedure.

Steps:

1. Stop the MySQL server:

```bash
sudo service [mysql_service] stop
```

2. Dump the database to a file:

```bash
mysqldump -u [username] -p[password] [database_name] > backup.sql
```

3. Start the MySQL server again:

```bash
sudo service [mysql_service] start
```

> **Added note (not from source):** `mysqldump` needs a running server to connect to, so the steps as written
> would fail while the server is stopped. A true cold backup normally means stopping the server and copying the
> data directory files; a `mysqldump` taken while writes are blocked is a consistent logical backup instead.

## Key takeaways
- Logical backup: database structure and data exported as SQL statements (e.g. `mysqldump`).
- Physical backup: exact binary copy of the database system, including configuration and data files
  (e.g. Percona XtraBackup); faster to restore.
- Hot backup: taken while the database runs; cold backup: taken while it is shut down.
