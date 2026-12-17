# MySQL BLACKHOLE Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-blackhole-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (own demo tables `products`, `sample_tables`) |
| **MySQL version notes** | None stated in source |

## Overview
The BLACKHOLE engine keeps no table data at all: rows written to a BLACKHOLE table are thrown away immediately.
The tutorial demonstrates this and explains why the engine is still useful, mainly in replication.

## Introduction to MySQL BLACKHOLE storage engine
Check whether your server supports BLACKHOLE:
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
11 rows in set (0.00 sec)
```

### Example: data written to a BLACKHOLE table disappears
1. Create a BLACKHOLE table:
```sql
CREATE TABLE products(
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL
) ENGINE = 'BLACKHOLE';
```
2. Insert a row:
```sql
INSERT INTO products(name)
VALUES('Flagship product');
```
3. Query it:
```sql
SELECT * FROM products;
```
**Output:**
```text
Empty set (0.00 sec)
```
Nothing comes back, because BLACKHOLE tables don't keep data. So why have such an engine? Replication is one
scenario where it helps.

## Using the BLACKHOLE storage engine in a replication setup
Replication copies data changes from one MySQL server (the "master") to one or more others (the "slaves"). It is
used for load balancing, high availability and backups, and the goal is for the slaves' data to match the
master's.

BLACKHOLE fits when you want the master to *record* changes without *storing* the data locally. On the master,
create a BLACKHOLE table:

```sql
CREATE TABLE sample_tables (
  id INT AUTO_INCREMENT PRIMARY KEY, 
  data_column VARCHAR(255)
) ENGINE = BLACKHOLE;
```

How it works:
- Inserts, updates and deletes against `sample_tables` on the master are written to the **binary log**, the record
  of all data changes on which replication is built.
- The binary log is shipped to the slaves. There, a table with the same structure but a real engine (e.g. InnoDB
  or MyISAM) receives the changes, so the slaves end up with consistent data.
- Since the master's table is BLACKHOLE, the master carries no storage overhead for that data.

This lets you keep several servers consistent while keeping the master's storage needs small.

## Key takeaways
- BLACKHOLE tables store no data.
- In replication, BLACKHOLE lets the master log and forward changes without keeping the data itself.
