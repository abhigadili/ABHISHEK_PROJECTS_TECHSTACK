# MySQL MEMORY Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-memory-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (own demo table `caches`) |
| **MySQL version notes** | None stated in source |

## Overview
The `MEMORY` engine (formerly named `HEAP`) keeps a table's data entirely in the server's RAM, giving very fast
access to temporary data.

## Introduction to MySQL MEMORY storage engine
Typical uses:
- **Caching** – keep frequently read, rarely changed data in memory to speed up read-heavy applications.
- **Session data** – store web application session data for faster reads and writes.
- **Temporary tables** – hold intermediate results of complex queries; usually faster than disk-based engines.

Create a MEMORY table:
```sql
CREATE TABLE table_name(
   ... 
) ENGINE = MEMORY;
```

The table definition is saved in the MySQL data dictionary. When the server restarts, the table's data is lost,
but its definition remains.

## MySQL MEMORY storage engine example

### 1) Create a MEMORY table
```sql
CREATE TABLE caches (
   id INT
) ENGINE = MEMORY;
```
`caches` has a single `INT` column.

### 2) Insert data
```sql
INSERT INTO caches(id) 
VALUES 
  (1), 
  (2), 
  (3);
```

### 3) Query the data
```sql
SELECT id FROM caches;
```
**Output:**
```text
+------+
| id   |
+------+
|    1 |
|    2 |
|    3 |
+------+
3 rows in set (0.00 sec)
```
After a server restart, these rows are gone and the same query returns nothing.

## Key takeaways
- MEMORY tables hold their data entirely in memory.
- A server restart wipes the data, while the table definition survives in the data dictionary.
