# MySQL Binary Logs

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-binary-logs/ |
| **Category** | MySQL Administration › MySQL Server Logs |
| **Sample database** | none (creates a demo database `sampledb`) |
| **MySQL version notes** | None stated in source |

## Overview
Binary logs are files recording changes made to a MySQL database as a sequence of events: changes to data and to
objects such as tables, views and databases. This tutorial covers what they are for, how to configure them, the
SQL statements for managing them, and the `mysqlbinlog` tool for reading them.

## Introduction to the MySQL binary logs
- Creating a table records the `CREATE TABLE` statement in the binary log; deleting a row records the `DELETE`.
- `SELECT` is not logged, since it changes nothing.

Binary logs serve two main purposes:
- **Replication** – a dependable, efficient way to copy changes between MySQL servers.
- **Recovery** – they are essential for point-in-time recovery.

Supported formats:
- Statement-based (`STATEMENT`) – the source's description reads "enables logging to use row-based" (an evident
  copy error; this format logs the SQL statements themselves).
- Row-based (`ROW`) – logs using the row-based format.
- Mixed (`MIXED`) – logs using a mix of the two.

Each format has its own strengths and use cases. Binary logging adds overhead that can affect performance, so
monitor it, and consider turning it off on development and test servers.

## Binary log configuration

### 1) Enabling binary logging
Binary logging is on by default. To confirm, connect from Command Prompt / Terminal:
```bash
mysql -u root -p
```
and read `log_bin`:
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
1 row in set (0.00 sec)
```
`ON` means enabled; `OFF` means disabled. To enable it, add to `my.cnf` / `my.ini`:
```ini
log-bin=mysql-bin
```

### 2) Binary log format
The format is held in `binlog_format`:
```sql
show global variables like 'binlog_format';
```
**Output:**
```text
+---------------+-------+
| Variable_name | Value |
+---------------+-------+
| binlog_format | ROW   |
+---------------+-------+
1 row in set (0.00 sec)
```
This server uses `ROW`. To choose another format, add to the configuration file:
```ini
binlog_format=STATEMENT
```
Valid values: `ROW`, `STATEMENT`, `MIXED`.

### 3) Binary log location
By default binary logs go in the data directory. To use another directory, give an absolute path:
```ini
log-bin=/absolute/path/to/binary/logs/
```

### 4) Binary log retention
Binary logs grow over time. A retention policy, configured by number of days, maximum file size and number of
files, keeps disk use in check:

```ini
expire_logs_days=7 # 7 days
```
Logs older than 7 days are removed during normal log rotation.

```ini
max_binlog_size=100M
```
Each binary log file is capped at 100 megabytes. Sizes can be given in bytes or with `K`, `M` or `G`.

```ini
max_binlog_files=10
```
At most 10 binary log files are kept; when that number is reached, older files are purged to make room.

### 5) Encryption of binary logs
For better security, encrypt the logs with the `encrypt-binlog` option:
```ini
encrypt-binlog=1
```

> **Added note (not from source):** in MySQL 8.0, `expire_logs_days` is deprecated in favour of
> `binlog_expire_logs_seconds`; `max_binlog_files` and `encrypt-binlog` are not MySQL Community Server options
> (they come from Percona Server and MariaDB respectively). MySQL 8.0 enables binary log encryption with
> `binlog_encryption=ON`.

## Binary log statements

### 1) SHOW BINARY LOGS
Lists the available binary log files:
```sql
SHOW BINARY LOGS;
```
**Sample output:**
```text
+---------------+-----------+-----------+
| Log_name      | File_size | Encrypted |
+---------------+-----------+-----------+
| binlog.000001 |     11322 | No        |
| binlog.000002 |       201 | No        |
| binlog.000003 |       483 | No        |
+---------------+-----------+-----------+
3 rows in set (0.00 sec)
```

### 2) SHOW MASTER STATUS
Shows the source server's current binary log file and replication position:
```sql
SHOW MASTER STATUS;
```
**Sample output:**
```text
+---------------+----------+--------------+------------------+-------------------+
| File          | Position | Binlog_Do_DB | Binlog_Ignore_DB | Executed_Gtid_Set |
+---------------+----------+--------------+------------------+-------------------+
| binlog.000003 |      483 |              |                  |                   |
+---------------+----------+--------------+------------------+-------------------+
1 row in set (0.00 sec)
```

### 3) PURGE BINARY LOGS
Deletes older binary logs up to (not including) a named file. This removes `binlog.000001` and `binlog.000002`:
```sql
PURGE BINARY LOGS TO 'binlog.000003';
```
List the logs again:
```sql
SHOW BINARY LOGS;
```
**Output:**
```text
+---------------+-----------+-----------+
| Log_name      | File_size | Encrypted |
+---------------+-----------+-----------+
| binlog.000003 |       483 | No        |
+---------------+-----------+-----------+
1 row in set (0.00 sec)
```
Only `binlog.000003` remains.

### 4) FLUSH BINARY LOGS
Makes the server close the current log file and start a new one:
```sql
FLUSH BINARY LOGS;
```
Any subsequent change is written to the new file. For instance, create a database:
```sql
CREATE DATABASE sampledb;
```
Then list the logs:
```sql
SHOW BINARY LOGS;
```
**Output:**
```text
+---------------+-----------+-----------+
| Log_name      | File_size | Encrypted |
+---------------+-----------+-----------+
| binlog.000003 |       527 | No        |
| binlog.000004 |       157 | No        |
+---------------+-----------+-----------+
2 rows in set (0.00 sec)
```

## The mysqlbinlog utility: examining binary log files
`mysqlbinlog` shows the SQL statements stored in a binary log.

1. Open Command Prompt (Windows) or Terminal (Unix-like).
2. Display a log file:
```bash
mysqlbinlog /var/lib/mysql/binlog.000003
```
This prints the contents of `binlog.000003`. To save the output, redirect it with `>` on Unix-like systems:
```bash
mysqlbinlog /var/lib/mysql/binlog.000003 > ~/binlog.txt
```

## Key takeaways
- Binary logs record change events to data and database objects.
- They are used for replication and point-in-time recovery.
- `mysqlbinlog` displays the contents of binary log files.
