# innodb_buffer_pool_size: Configure InnoDB Buffer Pool Size

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_buffer_pool_size/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | Default `innodb_buffer_pool_size` in MySQL 8.0 is 128MB |

## Overview
How to inspect and change the InnoDB buffer pool size with the `innodb_buffer_pool_size` variable, both through
the configuration file and online.

## Buffer pool
- The buffer pool is InnoDB's in-memory cache for frequently used data and indexes.
- When a query needs data, InnoDB loads it from disk into the buffer pool; if it is already there, MySQL serves it
  from memory and avoids slower disk I/O.
- It especially boosts read workloads, i.e. workloads that mostly retrieve existing data rather than update it.
  Generally, a bigger buffer pool means better performance.
- Its size is set by `innodb_buffer_pool_size`. The best value depends on available memory and the workload.
- Rule of thumb: on a server dedicated to MySQL, give the buffer pool about 80% of available memory.

## Checking innodb_buffer_pool_size
Connect:
```bash
mysql -u root -p
```
Show the current value:
```sql
SHOW GLOBAL VARIABLES LIKE 'innodb_buffer_pool_size';
```
**Output:**
```text
+-------------------------+-----------+
| Variable_name           | Value     |
+-------------------------+-----------+
| innodb_buffer_pool_size | 134217728 |
+-------------------------+-----------+
1 row in set (0.04 sec)
```
The value is in bytes. Convert to megabytes:
```sql
SELECT 
   ROUND(@@innodb_buffer_pool_size / 1024 / 1024,0) "innodb_buffer_pool_size (MB)";
```
**Output:**
```text
+------------------------------+
| innodb_buffer_pool_size (MB) |
+------------------------------+
|                          128 |
+------------------------------+
1 row in set (0.00 sec)
```
**Version note:** 128MB is the MySQL 8.0 default.

## Changing the buffer pool size in the configuration file
1. Edit `my.ini` / `my.cnf` and set a larger size, e.g. 1GB, then save:
```ini
innodb_buffer_pool_size=1GB
```
2. Restart the MySQL server.
3. Connect:
```bash
mysql -u root -p
```
4. Check the variable:
```sql
SHOW GLOBAL VARIABLES LIKE 'innodb_buffer_pool_size';
```
**Output:**
```text
+-------------------------+------------+
| Variable_name           | Value      |
+-------------------------+------------+
| innodb_buffer_pool_size | 1073741824 |
+-------------------------+------------+
1 row in set (0.02 sec)
```
The new value (1GB in bytes) is in effect.

> **Added note (not from source):** MySQL's documented size suffixes are `K`, `M` and `G` (e.g. `1G`). If `1GB`
> is rejected or warned about on your server, write `innodb_buffer_pool_size=1G`.

For buffer pools of several gigabytes, split the pool into multiple instances with `innodb_buffer_pool_instances`
to improve concurrency.

## Configuring innodb_buffer_pool_size online
The variable can be changed at runtime:
```sql
SET GLOBAL innodb_buffer_pool_size=1073741824;
```
This resizes the buffer pool without a restart, but the change is lost when the server restarts.

## Key takeaways
- `innodb_buffer_pool_size` controls the buffer pool size.
- On a dedicated MySQL server, allocate about 80% of memory to the buffer pool.
