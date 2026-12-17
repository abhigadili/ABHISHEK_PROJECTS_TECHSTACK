# MySQL InnoDB Storage Engine

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-administration/mysql-innodb-storage-engine/ |
| **Category** | MySQL Administration › MySQL Storage Engines |
| **Sample database** | none (placeholder table `sample_table`) |
| **MySQL version notes** | InnoDB has been the default engine since MySQL 5.5 (MyISAM before) |

## Overview
InnoDB is MySQL's general-purpose, default storage engine, designed to balance reliability with performance.
This tutorial shows how InnoDB tables are created or converted and summarises the engine's main features.

## Introduction to MySQL InnoDB storage engine
A `CREATE TABLE` without an `ENGINE` clause produces an InnoDB table, unless the server's default engine has been
changed:

```sql
CREATE TABLE sample_table(
   ... 
);
```

You can also request InnoDB explicitly:

```sql
CREATE TABLE sample_table(
   ... 
) ENGINE=INNODB;
```

**Version note:** InnoDB became the default engine in MySQL 5.5; earlier versions defaulted to MyISAM.

To switch an existing table from another engine to InnoDB:

```sql
ALTER TABLE sample_table ENGINE = InnoDB;
```

## Key features of InnoDB

### 1) Transaction support
Several SQL statements can be grouped into one transaction that is committed or rolled back as a whole, which
keeps data consistent and reliable.

### 2) Row-level locking
Locks are taken on individual rows, so different transactions can change different rows of the same table at the
same time without waiting for each other. This improves concurrency and performance.

### 3) Foreign key support
Foreign keys define relationships between tables and enforce referential integrity, which is essential for data
consistency.

### 4) Automatic crash recovery
After a crash or an unexpected shutdown, InnoDB recovers automatically and returns the database to a consistent
state without manual work.

### 5) MVCC (Multi-Version Concurrency Control)
MVCC coordinates concurrent access so readers and writers don't block one another, enabling high concurrency.

### 6) Full-text search
InnoDB supports full-text indexes for complex text searches over table data.

## Key takeaways
- InnoDB combines high reliability with good performance.
- It is the default storage engine in MySQL 5.5 and later.
