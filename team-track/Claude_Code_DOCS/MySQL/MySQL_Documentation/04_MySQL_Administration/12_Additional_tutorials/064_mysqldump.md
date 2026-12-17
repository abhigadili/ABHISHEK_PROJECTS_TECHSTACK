# MySQL Backup Utility: mysqldump

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysqldump/ |
| **Category** | MySQL Administration › Additional tutorials |
| **Sample database** | classicmodels (also `world` in one example) |
| **MySQL version notes** | None stated in source |

## Overview
`mysqldump` is MySQL's command-line backup utility. It writes the structure and/or data of one or more databases
to a file that can later be used to restore them. Typical uses: backup and restore, database migration, and moving
databases between servers. (The source opens with an illustrative image.)

## Where mysqldump is located
It is normally installed along with the MySQL server:
- **Linux** (Ubuntu, CentOS, etc.): `/usr/bin/`. Locate it with `which mysqldump`.
- **Windows**: `C:\Program Files\MySQL\MySQL Server X.Y\bin\`, where `X.Y` is the server version.
- **macOS**: `/usr/bin/`, as on Linux.

Adding that directory to the `PATH` environment variable lets you run `mysqldump` from any folder in a command
prompt or terminal.

## Basic syntaxes

### 1) Dump one or more tables

```bash
mysqldump -u root -p [options] db_name [tbl_name ...] > output_file
```

### 2) Dump one or more databases

```bash
mysqldump -u root -p [options] --databases db_name ... > output_file
```

### 3) Dump all databases

```bash
mysqldump -u root -p [options] --all-databases > output_file
```

## mysqldump options

Most options have a long form and a short form. For the user name, the long form is:

```ini
--user=username
```

and the short form is:

```bash
-u username
```

Common options (the extracted source shows the long forms with a single dash "–"; they are written here with the
correct double dash):

| Option | Short Form | Meaning |
|---|---|---|
| `--user` | `-u` | User name |
| `--password` | `-p` | Password |
| `--add-drop-database` | N/A | Put a `DROP DATABASE` before each `CREATE DATABASE` |
| `--add-drop-table` | N/A | Put a `DROP TABLE` before each `CREATE TABLE` |
| `--add-drop-trigger` | N/A | Put a `DROP TRIGGER` before each `CREATE TRIGGER` |
| `--add-locks` | N/A | Wrap each table's dump in `LOCK TABLES` / `UNLOCK TABLES` |
| `--all-databases` | `-A` | Dump all tables in all databases |
| `--databases` | `-B` | Treat every name argument as a database name, so one or more databases are dumped |
| `--no-data` | `-d` | Leave out table rows (structure only) |
| `--result-file` | `-r` | Write output to the given file, overwriting it if it exists |
| `--routines` | `-R` | Include stored procedures and functions in the dump |
| `--no-create-db` | `-n` | Omit the `CREATE DATABASE` statements that `--databases` / `--all-databases` would add |
| `--no-create-info` | `-t` | Omit the `CREATE TABLE` statement for each dumped table |

## mysqldump examples

### Example 1: Back up a single database

```bash
mysqldump -u username -p -B db_name > path_to_backup_file
```

- `mysqldump` – the backup utility.
- `-u username` – the MySQL account to connect as.
- `-p` – prompt for that account's password.
- `-B` – treat the following argument as a database name, not a list of tables.
- `db_name` – the database to back up.
- `> path_to_backup_file` – redirect the dump into this file.

Back up `classicmodels` to `D:\backup\classicmodels.sql`:

```bash
mysqldump -u root -p -B classicmodels > D:\backup\classicmodels.sql
```

After you enter root's password, the database is dumped to that file.

To give the password inside the command, use the long `--password` option:

```bash
mysqldump -u root --password=Abcd1234 -B classicmodels > D:\backup\classicmodels.sql
```

This triggers a warning:

```text
mysqldump: [Warning] Using a password on the command line interface can be insecure.
```

### Example 2: Back up multiple databases

List the database names after `-B` / `--databases`:

```bash
mysqldump -u username -p -B <dbname1>[,<dbname2>, ...] > path_to_backup_file
```

- `-B` – signals that one or more database names follow.
- `<dbname1>[,<dbname2>, ...]` – the databases to back up (the source describes them as comma-separated).
- The other parts are as in Example 1.

Back up `classicmodels` and `world`:

```bash
mysqldump -u root -p --databases classicmodels world > D:\backup\databases.sql
```

> **Added note (not from source):** as the concrete example shows, database names are actually separated by
> spaces, not commas. The source text also says `--database`; the option is `--databases`.

### Example 3: Back up all databases

Use `-A`:

```bash
mysqldump -u username -p -A > path_to_backup_file
```

```bash
mysqldump -u root -p -A > D:\backup\all_databases.sql
```

### Example 4: Back up specific tables

```bash
mysqldump -u username -p db_name tbl_name1, tbl_name2,... > path_to_backup_file
```

Back up the `employees` table of `classicmodels`:

```bash
mysqldump -u root -p classicmodels employees > d:\backup\employees.sql
```

> **Added note (not from source):** as with databases, list table names separated by spaces, without commas.

### Example 5: Structure only

Use `-d`:

```bash
mysqldump -u username -p -d db_name > path_to_backup_file
```

The file contains only the SQL needed to recreate the structure; there are no `INSERT` statements.

```bash
mysqldump -u root -p -d classicmodels > d:\backup\classicmodels.sql
```

### Example 6: Data only

Use `-t`:

```bash
mysqldump -u username -p -t db_name > path_to_backup_file
```

The file contains the statements that lock the tables and insert the rows, but no `CREATE TABLE` statements.

```bash
mysqldump -u root -p -t classicmodels > d:\backup\classicmodels.sql
```

## Key takeaways
- `mysqldump` creates backups of databases on a MySQL server.
- Choose scope with table names, `-B`/`--databases`, or `-A`/`--all-databases`.
- `-d` dumps structure only; `-t` dumps data only.
