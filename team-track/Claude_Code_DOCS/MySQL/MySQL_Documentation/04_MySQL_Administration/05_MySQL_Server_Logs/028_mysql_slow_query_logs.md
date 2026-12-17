# MySQL Slow Query Logs

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-slow-query-logs/ |
| **Category** | MySQL Administration › MySQL Server Logs |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
Queries that run longer than a configured threshold are treated by MySQL as **slow queries** and can be recorded
in the **slow query log**. That log is a key tool for analysing and tuning performance. This tutorial covers its
configuration and the `mysqldumpslow` tool for summarising it.

## Slow query log configuration

### 1) Checking the current configuration
Connect from Command Prompt / Terminal:
```bash
mysql -u root -p
```
Show the slow query log variables:
```sql
SHOW VARIABLES LIKE '%slow_query%';
```
**Output:**
```text
+---------------------+----------------------------------+
| Variable_name       | Value                            |
+---------------------+----------------------------------+
| slow_query_log      | OFF                              |
| slow_query_log_file | /var/lib/mysql/mysql-slow.log    |
+---------------------+----------------------------------+
2 rows in set (0.00 sec)
```
- `slow_query_log` – `ON` when logging is enabled, `OFF` when disabled. It is `OFF` by default.
- `slow_query_log_file` – the file slow queries are written to.

### 2) Setting up a slow query log file
Create a directory, create the log file, and give the `mysql` user ownership:
```bash
mkdir -p /var/log/mysql/
```
```bash
touch /var/log/mysql/mysql-slow.log
```
```bash
chown -R mysql:mysql /var/log/mysql/
```

### 3) Enabling slow query logs
**Option A – configuration file.** Add:
```ini
[mysqld]
slow_query_log = 1
slow_query_log_file = /var/log/mysql/mysql-slow.log
long_query_time = 1
```
- `slow_query_log = 1` turns logging on.
- `slow_query_log_file` gives the log path, `/var/log/mysql/mysql-slow.log`.
- `long_query_time` is the threshold in seconds; queries taking longer are logged. One second is used here for
  demonstration.

Save the file and restart the MySQL server.

**Option B – at runtime.** Connect:
```bash
mysql -u root -p
```
Set the variables:
```sql
set global slow_query_log = 1;
set global slow_query_log_file = '/var/log/mysql/mysql-slow.log';
set global long_query_time = 1;
```
Verify:
```sql
select @@slow_query_log, @@slow_query_log_file, @@long_query_time;
```
**Output:**
```text
+------------------+-------------------------------+-------------------+
| @@slow_query_log | @@slow_query_log_file         | @@long_query_time |
+------------------+-------------------------------+-------------------+
|                1 | /var/log/mysql/mysql-slow.log |          1.000000 |
+------------------+-------------------------------+-------------------+
1 row in set (0.00 sec)
```

### 4) Executing a slow query
This query takes 3 seconds:
```sql
select sleep(3);
```

### 5) Analyzing slow queries
Read the log file:
```bash
cat '/var/log/mysql/mysql-slow.log'
```
**Extract:**
```text
# User@Host: root[root] @ localhost []  Id:    11
# Query_time: 3.000500  Lock_time: 0.000000 Rows_sent: 1  Rows_examined: 1
SET timestamp=1703580567;
select sleep(3);
```
The final line is the logged query; its 3-second run time exceeds the 1-second `long_query_time`.

For a summarised view, use `mysqldumpslow`, which parses the log and groups similar queries:
```bash
mysqldumpslow /var/log/mysql/mysql-slow.log
```
**Output:**
```text
Reading mysql slow query log from /var/log/mysql/mysql-slow.log
Count: 1  Time=3.00s (3s)  Lock=0.00s (0s)  Rows=1.0 (1), root[root]@localhost
  select sleep(N)
```

## Key takeaways
- The slow query log records queries that exceed a set execution-time threshold.
- `mysqldumpslow` summarises the queries in the slow query log.

## Additional explanation (not from source)
- A `SET GLOBAL long_query_time` change applies to new connections; the session that ran it keeps its old value
  until it reconnects.
