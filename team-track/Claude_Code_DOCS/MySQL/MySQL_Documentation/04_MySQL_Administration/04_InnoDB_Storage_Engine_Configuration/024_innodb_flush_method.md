# innodb_flush_method: Configure InnoDB Flush Method

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/innodb_flush_method/ |
| **Category** | MySQL Administration › InnoDB Storage Engine Configuration |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
The InnoDB flush method controls how data is moved from memory to disk, which strongly affects both performance and
data safety. It is set with the global variable `innodb_flush_method`.

## InnoDB flush methods

### Unix-like systems
Values can be given as a name (e.g. `fsync`) or a number (e.g. `0`):

| Method | Number | Meaning |
|---|---|---|
| `fsync` | 0 | Default. Calls the OS `fsync()` to make sure data reaches disk. Good durability, but disk I/O latency can cost performance. |
| `O_DSYNC` | 1 | Described in the source as similar to `O_DIRECT` (bypassing the buffer cache) while still synchronising metadata, balancing durability and speed. Useful when the file system supports `O_DSYNC` but not `O_DIRECT`. |
| `O_DIRECT` | 4 | Skips the OS buffer cache and writes straight to disk, which can speed up writes by avoiding double buffering. Needs a file system with direct I/O; available on some GNU/Linux versions, FreeBSD and Solaris. |
| `O_DIRECT_NO_FSYNC` | (none given) | Uses `O_DIRECT` for flushing but skips the `fsync()` call after each write. |

> **Added note (not from source):** in the MySQL manual, `O_DSYNC` opens the redo log files with `O_SYNC` and
> flushes data files with `fsync()`; it does not bypass the OS cache. Also, from MySQL 8.0.14 `O_DIRECT_NO_FSYNC`
> still calls `fsync()` after creating a new file or growing a file.

### Windows
On Windows InnoDB uses the `unbuffered` method, writing directly to the file system without caching. It can help
write-heavy applications but risks data loss if a crash occurs.

## Checking the InnoDB flush method
Connect:
```bash
mysql -u root -p
```
Query the variable:
```sql
show global variables like 'innodb_flush_method';
```
**Output on Windows:**
```text
+---------------------+------------+
| Variable_name       | Value      |
+---------------------+------------+
| innodb_flush_method | unbuffered |
+---------------------+------------+
1 row in set (0.02 sec)
```
**Output on Unix-like systems:**
```text
+---------------------+-------+
| Variable_name       | Value |
+---------------------+-------+
| innodb_flush_method | fsync |
+---------------------+-------+
1 row in set (0.01 sec)
```

## Setting the InnoDB flush method
1. Edit the configuration file:
```ini
innodb_flush_method = O_SYNC
```
(As printed in the source. The output below shows `O_DSYNC`, and `O_SYNC` is not one of the listed methods, so
`O_DSYNC` is almost certainly what was meant: `innodb_flush_method = O_DSYNC`.)

2. Save and restart the MySQL server.
3. Connect:
```bash
mysql -u root -p
```
4. Check the variable:
```sql
show global variables like 'innodb_flush_method';
```
**Output:**
```text
+---------------------+---------+
| Variable_name       | Value   |
+---------------------+---------+
| innodb_flush_method | O_DSYNC |
+---------------------+---------+
1 row in set (0.00 sec)
```

## Key takeaways
- The flush method decides how MySQL writes data from memory to disk.
- Configure it with the `innodb_flush_method` variable.
