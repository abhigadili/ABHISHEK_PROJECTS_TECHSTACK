# innodb_buffer_pool_instances: Configuring Multiple Buffer Pool Instances for Improved Concurrency in MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_buffer_pool_instances/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
How splitting the InnoDB buffer pool into several instances with `innodb_buffer_pool_instances` reduces contention
and improves concurrency.

## Buffer pool & concurrency
- The buffer pool caches frequently used data and indexes in memory so InnoDB can avoid disk reads.
- More memory for the buffer pool usually means better performance; its size is set with `innodb_buffer_pool_size`.
- With a large (multi-gigabyte) buffer pool, most requests are served from memory, and many threads may compete
  for the buffer pool at once, creating a bottleneck.
- Multiple buffer pool instances reduce that contention. `innodb_buffer_pool_instances` sets how many there are.
- Default: 1. Set a value above 1 to enable multiple instances; the maximum is 64.
- The setting only takes effect when `innodb_buffer_pool_size` is 1GB or more.

## Configuring buffer pool instances
1. In the configuration file (`my.ini` or `my.cnf`), set the number of instances, e.g. 2. It is read by `mysqld`,
   so it belongs in the `[mysqld]` section:
```ini
[mysqld]
innodb_buffer_pool_instances=2
```
2. Make sure `innodb_buffer_pool_size` is larger than 1GB:
```ini
[mysqld]
innodb_buffer_pool_size=2G
```
3. Save the file and restart MySQL.
4. Connect:
```bash
mysql -u root -p
```
5. Verify:
```sql
SHOW VARIABLES LIKE 'innodb_buffer_pool_instances';
```
**Output:**
```text
+------------------------------+-------+
| Variable_name                | Value |
+------------------------------+-------+
| innodb_buffer_pool_instances | 2     |
+------------------------------+-------+
1 row in set (0.01 sec)
```

## Key takeaways
- Multiple buffer pool instances can markedly improve concurrency and performance on servers with large buffer pools.
- Configure them with `innodb_buffer_pool_instances`.
