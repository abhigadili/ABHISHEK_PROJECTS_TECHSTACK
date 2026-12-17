# MySQL Storage Engines

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-storage-engines/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none |
| **MySQL version notes** | InnoDB is the default engine from MySQL 5.5; MyISAM was the default before 5.5 |

## Overview
A storage engine is the software component that decides how a table's data is stored, read and modified, and it
also determines the table's structure and capabilities. MySQL offers several engines, each with its own
features; knowing them helps you choose the right one for performance.

## Introduction to MySQL storage engines

### Listing engines from information_schema
```sql
SELECT 
  engine, 
  support 
FROM 
  information_schema.engines 
ORDER BY 
  engine;
```
**Output:**
```text
+--------------------+---------+
| engine             | support |
+--------------------+---------+
| ARCHIVE            | YES     |
| BLACKHOLE          | YES     |
| CSV                | YES     |
| FEDERATED          | NO      |
| InnoDB             | DEFAULT |
| MEMORY             | YES     |
| MRG_MYISAM         | YES     |
| MyISAM             | YES     |
| ndbcluster         | NO      |
| ndbinfo            | NO      |
| PERFORMANCE_SCHEMA | YES     |
+--------------------+---------+
11 rows in set (0.02 sec)
```
The `support` column means:
- `YES` – the engine is available.
- `NO` – it is not available.
- `DEFAULT` – available and used as the default engine.

### Listing engines with SHOW ENGINES
```sql
SHOW ENGINES;
```
**Output:**
```text
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| Engine             | Support | Comment                                                        | Transactions | XA   | Savepoints |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
| MEMORY             | YES     | Hash based, stored in memory, useful for temporary tables      | NO           | NO   | NO         |
| MRG_MYISAM         | YES     | Collection of identical MyISAM tables                          | NO           | NO   | NO         |
| CSV                | YES     | CSV storage engine                                             | NO           | NO   | NO         |
| FEDERATED          | NO      | Federated MySQL storage engine                                 | NULL         | NULL | NULL       |
| PERFORMANCE_SCHEMA | YES     | Performance Schema                                             | NO           | NO   | NO         |
| MyISAM             | YES     | MyISAM storage engine                                          | NO           | NO   | NO         |
| InnoDB             | DEFAULT | Supports transactions, row-level locking, and foreign keys     | YES          | YES  | YES        |
| ndbinfo            | NO      | MySQL Cluster system information storage engine                | NULL         | NULL | NULL       |
| BLACKHOLE          | YES     | /dev/null storage engine (anything you write to it disappears) | NO           | NO   | NO         |
| ARCHIVE            | YES     | Archive storage engine                                         | NO           | NO   | NO         |
| ndbcluster         | NO      | Clustered, fault-tolerant tables                               | NULL         | NULL | NULL       |
+--------------------+---------+----------------------------------------------------------------+--------------+------+------------+
11 rows in set (0.00 sec)
```

**Version note:** since MySQL 5.5, InnoDB is the default storage engine.

### Choosing an engine for a new table
```sql
CREATE TABLE table_name(
    column_list
) ENGINE = engine_name;
```
Without an `ENGINE` clause, the table uses the default engine.

### Storage engine feature comparison
(Reproduced as given in the source.)

| Feature | MyISAM | MEMORY | CSV | ARCHIVE | BLACKHOLE | MERGE | FEDERATED | InnoDB |
|---|---|---|---|---|---|---|---|---|
| Transactional | No | No | No | No | No | No | No | Yes |
| ACID Compliance | No | No | No | No | No | No | No | Yes |
| Table-level locking | Yes | No | Yes | Yes | Yes | No | Yes | Yes |
| Full-text search | Yes | No | No | No | No | No | No | Yes |
| Foreign key constraints | No | No | No | No | No | No | No | Yes |
| Crash recovery | No | No | No | No | No | No | No | Yes |
| External data access | No | No | Yes | Yes | No | No | Yes | No |
| Temporary tables | Yes | Yes | No | No | No | No | No | Yes |
| Default storage engine | No | No | No | No | No | No | No | Yes |

> **Added note (not from source):** InnoDB's normal locking granularity is row-level (as the `SHOW ENGINES`
> comment says); the "Table-level locking" row above should be read with that in mind.

## InnoDB
- Full support for ACID transactions, with good performance.
- Supports foreign keys, commit, rollback and roll-forward.
- A table can grow to 64TB.
- Like MyISAM, its tables are portable across platforms and operating systems.
- MySQL checks and, when necessary, repairs InnoDB tables at startup.

## MyISAM
- A successor to the older ISAM engine, tuned for compression and speed; portable across platforms.
- A table can be as large as 256TB.
- Tables can be compressed into read-only tables to save space.
- At startup MySQL checks MyISAM tables for corruption and repairs them if errors are found.
- Main weakness: not transaction-safe.

**Version note:** MyISAM was the default engine before MySQL 5.5; from 5.5 onward the default is InnoDB.

## MERGE
- A virtual table that presents several identically structured MyISAM tables as one. Also called `MRG_MyISAM`.
- Has no indexes of its own; it uses those of the underlying tables.
- `DROP TABLE` on a MERGE table removes only the MERGE table, not the underlying tables.
- Can speed up work that would otherwise join many tables.
- Only `SELECT`, `DELETE`, `UPDATE` and `INSERT` are allowed on it.

## MEMORY
- Data lives entirely in memory and uses hash indexes, so it is faster than MyISAM.
- Data survives only as long as the server is running.
- Formerly called HEAP.

## ARCHIVE
- Stores large numbers of rows for archiving in compressed form to save disk space.
- Rows are compressed on insert and decompressed on read.
- Only `INSERT` and `SELECT` are allowed.
- No index support, so reads need a full table scan.

## CSV
- Stores data in comma-separated values files, which makes it easy to move data to non-SQL tools such as spreadsheets.
- Does not support `NULL`.
- Reads require a full table scan.

## BLACKHOLE
- Stores no data: anything written to it is discarded.
- Useful in replication when you want the master to record data changes without keeping that data locally.

## FEDERATED
- Lets you work with data on a remote MySQL server without clustering or replication.
- The local FEDERATED table holds no data; queries fetch rows automatically from the remote table.

## Key takeaways
- The storage engine controls how MySQL stores, retrieves and changes table data.
- InnoDB is MySQL's default engine.
- Use the `ENGINE` clause of `CREATE TABLE` to pick a non-default engine.
- Every engine has strengths and weaknesses, so choosing the right one matters for your application.
