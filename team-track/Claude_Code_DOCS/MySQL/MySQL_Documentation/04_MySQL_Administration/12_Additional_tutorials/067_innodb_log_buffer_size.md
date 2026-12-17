# innodb_log_buffer_size: Configure InnoDB Log Buffer Size

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_log_buffer_size/ |
| **Category** | MySQL Administration › Additional tutorials |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This tutorial shows how to size the InnoDB log buffer with the `innodb_log_buffer_size` configuration variable.

- The **log buffer** is an in-memory area where InnoDB keeps data changes before they are flushed to the log
  files on disk.
- Choosing a good size can speed things up, because fewer costly disk I/O operations are needed.
- The buffer's size is governed by the `innodb_log_buffer_size` variable.
- For most workloads the default works fine. Write-heavy applications may benefit from a larger value chosen
  according to the server's memory and the application's behaviour.
- To decide whether a change is needed, look at the `Innodb_log_waits` status variable. A *log wait* happens
  when a transaction cannot write to the log buffer because it is full; the variable counts how many times
  that has happened.
- A value above zero is a sign that the log buffer is probably too small.

## Checking InnoDB log waits

### Example 1: Read `Innodb_log_waits`
Step 1 – connect to the server:
```bash
mysql -u root -p
```
Step 2 – query the status variable:
```sql
SHOW GLOBAL STATUS LIKE 'Innodb_log_waits';
```
**Output:**
```text
+------------------+-------+
| Variable_name    | Value |
+------------------+-------+
| Innodb_log_waits | 0     |
+------------------+-------+
1 row in set (0.00 sec)
```
A value of zero means the current buffer is big enough. If the number were greater than zero, you would raise
the buffer size.

## Configuring `innodb_log_buffer_size`

### Example 2: Set the buffer to 32 MB and verify
Step 1 – edit the MySQL configuration file (`my.ini` or `my.cnf`) and pick a value that suits the machine's
memory and workload. Here it is set to 32 MB:
```ini
innodb_log_buffer_size = 32M
```
Step 2 – restart the MySQL server so the new setting is applied.

Step 3 – reconnect:
```bash
mysql -u root -p
```
Step 4 – inspect the global variable:
```sql
SHOW GLOBAL VARIABLES LIKE 'innodb_log_buffer_size';
```
**Output:**
```text
+------------------------+----------+
| Variable_name          | Value    |
+------------------------+----------+
| innodb_log_buffer_size | 33554432 |
+------------------------+----------+
1 row in set (0.01 sec)
```
The value is reported in bytes. To express it in megabytes:
```sql
SELECT ROUND(@@innodb_log_buffer_size / 1024 / 1024, 0);
```
**Output:**
```text
+--------------------------------------------------+
| ROUND(@@innodb_log_buffer_size / 1024 / 1024, 0) |
+--------------------------------------------------+
|                                               32 |
+--------------------------------------------------+
1 row in set (0.00 sec)
```
The result, 32, matches the 32 MB written in the configuration file.

## Key takeaways
- Use `innodb_log_buffer_size` to size the InnoDB log buffer according to available memory and application needs.
- `Innodb_log_waits` greater than zero suggests the buffer is too small.

## Additional explanation (not from source)
- In MySQL 8.0 `innodb_log_buffer_size` is also dynamic, so `SET GLOBAL innodb_log_buffer_size = 33554432;`
  can change it without a restart; the config file entry makes the change persist.
