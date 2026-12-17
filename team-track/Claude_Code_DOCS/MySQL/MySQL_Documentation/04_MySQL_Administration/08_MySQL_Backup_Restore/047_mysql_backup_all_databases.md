# How to Back Up and Restore All Databases in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-backup-all-databases/ |
| **Category** | MySQL Administration › MySQL Backup & Restore |
| **Sample database** | own demo databases `testdb1`, `testdb2`, `testdb3` |
| **MySQL version notes** | None stated in source |

## Overview
Dump every database on a MySQL server into one file with `mysqldump --all-databases`, then restore them all with
the `mysql` client. The walkthrough creates test databases, backs up, drops two databases, and restores them.

## Creating sample databases

Connect from Command Prompt (Windows) or a terminal (Unix-like systems):

```bash
mysql -u root -p
```

List the databases:

```sql
show databases;
```

**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
+--------------------+
4 rows in set (0.00 sec)
```

Only the four system databases exist. Create three test databases:

```sql
CREATE DATABASE testdb1;
CREATE DATABASE testdb2;
CREATE DATABASE testdb3;
```

List again:

```sql
show databases;
```

**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
| testdb1            |
| testdb2            |
| testdb3            |
+--------------------+
7 rows in set (0.00 sec)
```

Exit:

```sql
exit
```

## Backing up all databases

From Command Prompt or a terminal:

```bash
mysqldump -h localhost -u root -p --all-databases > D:\backup\all_databases.sql
```

What each part does:
- `mysqldump` – the dump utility.
- `-h localhost` – server host; here the same machine.
- `-u root` – connecting account.
- `-p` – prompt for the password.
- `--all-databases` – dump every database on the server rather than one, including structure and data of the
  system databases.
- `> D:\backup\all_databases.sql` – redirect the output into that file, which then holds the SQL needed to
  recreate all databases and their data.

Afterwards you can inspect `all_databases.sql` in `D:\backup`.

## Accidentally removing a database

Connect:

```bash
mysql -u root -p
```

Drop two of the test databases:

```sql
drop database testdb1;
drop database testdb2;
```

Check:

```sql
 show databases;
```

**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
| testdb3            |
+--------------------+
5 rows in set (0.00 sec)
```

Exit:

```sql
exit
```

The goal now is to get `testdb1` and `testdb2` back from the dump.

## Restoring all databases

From Command Prompt or a terminal, feed the whole dump to the `mysql` client:

```bash
mysql -h localhost -u root -p < D:\backup\all_databases.sql
```

Connect and check:

```bash
mysql -h localhost -u root -p
```

```sql
show databases;
```

**Output:**
```text
+--------------------+
| Database           |
+--------------------+
| information_schema |
| mysql              |
| performance_schema |
| sys                |
| testdb1            |
| testdb2            |
| testdb3            |
+--------------------+
7 rows in set (0.00 sec)
```

`testdb1` and `testdb2` are back.

## Key takeaways
- `mysqldump --all-databases` writes all databases on a server to a single file.
- `mysql < file.sql` restores all databases from that file.

## Additional explanation (not from source)
- No database name is passed to `mysql` when restoring, because an `--all-databases` dump contains its own
  `CREATE DATABASE` and `USE` statements for each database.
