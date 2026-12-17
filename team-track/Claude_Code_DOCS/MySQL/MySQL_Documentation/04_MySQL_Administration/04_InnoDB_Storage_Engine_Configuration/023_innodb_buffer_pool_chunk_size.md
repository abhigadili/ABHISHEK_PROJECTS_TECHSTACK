# innodb_buffer_pool_chunk_size: Configure Buffer Pool Chunk Size

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_buffer_pool_chunk_size/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | In MySQL 8.0 the default chunk size is 128MB (valid range 1MB–512MB) |

## Overview
`innodb_buffer_pool_chunk_size` sets the unit (chunk) size InnoDB uses when resizing the buffer pool. This
tutorial explains how it relates to the buffer pool size and instance count, and how to view and set it.

## Introduction to innodb_buffer_pool_chunk_size
- The buffer pool caches frequently used data in memory to avoid disk reads. Its size comes from
  `innodb_buffer_pool_size`; for multi-gigabyte pools, `innodb_buffer_pool_instances` splits it for concurrency.
- `innodb_buffer_pool_chunk_size` defines the chunk size used for buffer pool resizing.
- It affects the pool size indirectly: the total pool size is always a multiple of
  `innodb_buffer_pool_chunk_size` * `innodb_buffer_pool_instances`.
- **Version note:** MySQL 8.0 default is 128MB; allowed range 1MB to 512MB. Keep the number of chunks at or below
  1000 to avoid performance problems.
- It can be set only at startup or in the configuration file, not with `SET` while the server is running.
- `innodb_buffer_pool_chunk_size` * `innodb_buffer_pool_instances` must not exceed `innodb_buffer_pool_size`;
  otherwise MySQL truncates the chunk size to `innodb_buffer_pool_size` / `innodb_buffer_pool_instances`.
- When the chunk size changes, MySQL adjusts `innodb_buffer_pool_size` during buffer pool initialization so it
  equals, or is a multiple of, chunk size × instances:

```text
innodb_buffer_pool_size = n * (innodb_buffer_pool_chunk_size * innodb_buffer_pool_instances)
```

## Checking the innodb_buffer_pool_chunk_size value
Connect:
```bash
mysql -u root -p
```
Show the value:
```sql
SHOW GLOBAL VARIABLES LIKE 'innodb_buffer_pool_chunk_size';
```
**Output:**
```text
+-------------------------------+-----------+
| Variable_name                 | Value     |
+-------------------------------+-----------+
| innodb_buffer_pool_chunk_size | 134217728 |
+-------------------------------+-----------+
1 row in set (0.04 sec)
```
The value is in bytes: 134217728 bytes = 128MB, the default.

The source checks that the pool size is a whole multiple (32×) of chunk size × instances:
```sql
SELECT @@innodb_buffer_pool_size / @@innodb_buffer_pool_chunk_size * @@innodb_buffer_pool_instances multiple;
```
**Output:**
```text
+----------+
| multiple |
+----------+
|  32.0000 |
+----------+
1 row in set (0.00 sec)
```

> **Added note (not from source):** because of operator precedence, the query above computes
> `(size / chunk) * instances`. It gives the intended result only when there is one instance; the precise check is
> `@@innodb_buffer_pool_size / (@@innodb_buffer_pool_chunk_size * @@innodb_buffer_pool_instances)`.

## Configuring innodb_buffer_pool_chunk_size
Set it in the configuration file:
```ini
[mysqld]
innodb_buffer_pool_chunk_size=134217728
```
Restart the MySQL server for the change to apply.

Or pass it on the command line when starting the server:
```bash
mysqld --innodb-buffer-pool-chunk-size=134217728
```

## Key takeaways
- `innodb_buffer_pool_chunk_size` sets the chunk size used when resizing the InnoDB buffer pool.
