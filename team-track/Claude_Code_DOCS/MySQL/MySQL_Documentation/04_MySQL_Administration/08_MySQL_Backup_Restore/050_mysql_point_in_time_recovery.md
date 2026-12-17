# MySQL Point-in-time Recovery

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-point-in-time-recovery/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | own demo database `mydb` with table `contacts` |
| **MySQL version notes** | None stated in source (requires binary logging to be enabled) |

## Overview
Point-in-time recovery (PITR) brings a database back to its state at a chosen moment in the past. It needs two things:

- **A full backup** – the starting point of the recovery.
- **Binary logs** – files recording every change made to the database, which can be replayed up to the desired moment.

Without both a full backup and enabled binary logging, PITR is not possible.

> **Coverage note:** e-mail addresses in the source were partly obfuscated by the website and appear as
> `[email protected]`; they are reproduced as extracted.

## Checking binary log status

Open Command Prompt (Windows) or a terminal (Unix-like systems) and connect:

```bash
mysql -u root -p
```

Check whether binary logging is on via the `log_bin` variable:

```sql
show global variables like 'log_bin';
```

**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| log_bin       | ON    |
+---------------+-------+
1 row in set (0.01 sec)
```

`ON` means binary logging is enabled; if it is off, you must enable it first. Then exit:

```sql
exit
```

## Creating a sample database and taking a full backup

Reconnect:

```bash
mysql -u root -p
```

Create and select `mydb`:

```sql
CREATE DATABASE mydb;
```

```sql
USE mydb;
```

Create the `contacts` table:

```sql
CREATE TABLE IF NOT EXISTS contacts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(255) NOT NULL,
    last_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);
```

Insert three rows:

```sql
INSERT INTO contacts (first_name, last_name, email) 
VALUES
    ('John', 'Doe', '[email protected]'),
    ('Jane', 'Smith', '[email protected]'),
    ('Bob', 'Johnson', '[email protected]');
```

Exit:

```sql
exit
```

Take a full backup of `mydb` into `~/backup/`, as given in the source:

```bash
mysql -u root -p > ~/backup/mydb.sql
```

> **Added note (not from source):** this command as printed would not produce a backup; it appears to be a typo
> for `mysqldump -u root -p mydb > ~/backup/mydb.sql`.

## Making changes to the database

Reconnect and select `mydb`:

```bash
mysql -u root -p
```

```sql
USE mydb;
```

Add another contact:

```sql
INSERT INTO contacts(first_name, last_name, email)
VALUES('Bob','Climo', '[email protected]');
```

Now the mistake: the intention was to delete contact 1, but the `WHERE` clause was forgotten, so every row is removed:

```sql
DELETE FROM contacts;
```

The goal is to recover the `contacts` table. First, look at the current binary log position:

```sql
SHOW MASTER STATUS;
```

**Output:**
```text
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000001 |     4952 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
1 row in set (0.00 sec)
```

The active binary log file is `binlog.000001`. Exit:

```sql
exit
```

Use `mysqlbinlog` to find when the rows were deleted:

```bash
 mysqlbinlog  --verbose /var/lib/mysql/binlog.000001 | grep -i -C 10 "delete table"
```

**Output:**
```text
--
#231225 20:26:10 server id 1  end_log_pos 4921 CRC32 0x53432937         Delete_rows: table id 494 flags: STMT_END_F

BINLOG '
8oKJZRMBAAAARAAAAHISAAAAAO4BAAAAAAEABG15ZGIACGNvbnRhY3RzAAQDDw8PBvwD/AP8AwAB
AQACA/z/ADxQW1A=
8oKJZSABAAAAxwAAADkTAAAAAO4BAAAAAAEAAgAE/wABAAAABABKb2huAwBEb2UUAGpvaG4uZG9l
QGV4YW1wbGUuY29tAAIAAAAEAEphbmUFAFNtaXRoFgBqYW5lLnNtaXRoQGV4YW1wbGUuY29tAAMA
AAADAEJvYgcASm9obnNvbhcAYm9iLmpvaG5zb25AZXhhbXBsZS5jb20ABAAAAAMAQm9iBQBDbGlt
bxUAYm9iLmNsaW1vQGV4YW1wbGUuY29tNylDUw==
'/*!*/;
### DELETE FROM `mydb`.`contacts`
### WHERE
###   @1=1
###   @2='John'
###   @3='Doe'
###   @4='[email protected]'
### DELETE FROM `mydb`.`contacts`
### WHERE
###   @1=2
###   @2='Jane'
###   @3='Smith'
###   @4='[email protected]'
### DELETE FROM `mydb`.`contacts`
### WHERE
###   @1=3
###   @2='Bob'
###   @3='Johnson'
###   @4='[email protected]'
### DELETE FROM `mydb`.`contacts`
### WHERE
###   @1=4
###   @2='Bob'
###   @3='Climo'
###   @4='[email protected]'
# at 4921
#231225 20:26:10 server id 1  end_log_pos 4952 CRC32 0x634fce0a         Xid = 3194
COMMIT/*!*/;
SET @@SESSION.GTID_NEXT= 'AUTOMATIC' /* added by mysqlbinlog */ /*!*/;
DELIMITER ;
```

The event timestamp `#231225 20:26:10` shows that the delete happened at `2023-12-25 20:26:10`, so the database
must be recovered up to that moment.

## Performing a point-in-time recovery

Reconnect:

```bash
mysql -u root -p
```

Drop and recreate `mydb`:

```sql
DROP DATABASE mydb;
CREATE DATABASE mydb;
```

Exit:

```sql
exit
```

Restore the full backup:

```bash
mysql -u root -p mydb < ~/backup/mydb.sql
```

Replay the binary log up to (but not including) the moment of the delete:

```bash
mysqlbinlog --stop-datetime="2023-12-25 20:26:10" --verbose /var/lib/mysql/binlog.000001 | mysql -u root -p 
```

The command reads `binlog.000001`, stops at `2023-12-25 20:26:10`, and pipes the resulting SQL into the `mysql`
client, which executes it as `root` (prompting for the password).

Breakdown:
- **`mysqlbinlog`** – MySQL's utility for reading and displaying binary log files.
  - `--stop-datetime="2023-12-25 20:26:10"` – process events only until this date and time
    (December 25, 2023, 20:26:10).
  - `--verbose` – include extra detail with the log contents; useful for debugging and understanding entries.
  - `/var/lib/mysql/binlog.000001` – path of the binary log file to process.
- **`|` (pipe)** – sends the output of `mysqlbinlog` to the input of `mysql`.
- **`mysql`** – the client that executes the SQL statements produced by `mysqlbinlog`.
  - `-u root -p` – connect as `root` and prompt for the password.

Verify: connect, select `mydb`, and query the table:

```bash
mysql -u root -p
```

```sql
use mydb;
```

```sql
SELECT * FROM contacts;
```

**Output:**
```text
+----+------------+-----------+-------------------------+
| id | first_name | last_name | email                   |
+----+------------+-----------+-------------------------+
|  1 | John       | Doe       | [email protected]    |
|  2 | Jane       | Smith     | jane.smith@example.com  |
|  3 | Bob        | Johnson   | [email protected] |
|  4 | Bob        | Climo     | bob.climo@example.com   |
+----+------------+-----------+-------------------------+
4 rows in set (0.00 sec)
```

All four rows, including the one inserted after the full backup, are back: the table is in the state it was in
just before the faulty `DELETE`. Exit:

```sql
exit
```

## Key takeaways
- Point-in-time recovery restores a database to a specific past moment.
- Procedure: restore the latest full backup, then replay the binary log up to the target time with
  `mysqlbinlog --stop-datetime=... | mysql`.
- Binary logging must be enabled beforehand (`log_bin` = `ON`).

## Additional explanation (not from source)
- In practice, start the replay at the binlog position recorded when the full backup was taken
  (`--start-position` or `--start-datetime`), so changes already contained in the backup are not applied twice.
  `mysqldump --source-data` (or `--master-data` in older versions) records that position in the dump.
- `SHOW MASTER STATUS` is replaced by `SHOW BINARY LOG STATUS` in MySQL 8.2 and later.
