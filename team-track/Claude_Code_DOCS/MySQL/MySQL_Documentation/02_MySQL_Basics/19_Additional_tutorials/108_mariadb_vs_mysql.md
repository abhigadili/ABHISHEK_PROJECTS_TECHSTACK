# MariaDB vs. MySQL

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-basics/mariadb-vs-mysql/ |
| **Category** | MySQL Basics › Additional tutorials |
| **Sample database** | none |
| **MySQL version notes** | CTEs and window functions in MySQL since 8.0 (per source table) |

## Overview
This page consists of a single comparison table listing the main differences between MySQL and MariaDB: who
develops them, licensing and development model, storage engines, SQL features, and the tools available for
management, monitoring, backup, security and scaling.

> **Coverage note:** the source page contains only the comparison table (no prose, SQL or examples).

## Comparison table
The table below reproduces the source's comparison.

|  | MySQL | MariaDB |
|---|---|---|
| Developer | Oracle Corporation | MariaDB Corporation AB (MariaDB Enterprise), MariaDB Foundation (community MariaDB Server) |
| Protocols | MySQL | MySQL + MariaDB |
| Source code | Open Source + Proprietary | Open Source |
| Development | Closed | Open |
| Collaboration | Limited | Extensive |
| Storage Engines | InnoDB MyISAM BLACKHOLE CSV MEMORY ARCHIVE MERGE | InnoDB MyISAM BLACKHOLE CSV MEMORY ARCHIVE MERGE ColumnStore MyRocks Aria SphinxSE TokuDB CONNECT SEQUENCE Spider Cassandra |
| CHECK constraint | No | Yes |
| DEFAULT expression | No | Yes. Also, support DEFAULT values for `BLOB` and `TEXT` columns |
| Virtual columns | Yes | Yes |
| Dynamic columns | No | Yes |
| Roles | Yes | Yes |
| DELETE … RETURNING | Yes | No |
| GIS support | Yes | Yes |
| Progress Reporting for `ALTER TABLE` and `LOAD DATA INFILE` statement | No | Yes |
| Table Elimination | No | Yes |
| SQL Management | MySQL Workbench | SQLyog |
| Monitoring | MySQL Enterprise Monitor | Monyog |
| Backup | MySQL Enterprise Backup | MariaDB Backup |
| SQL Common Table Expressions (CTE) | Yes (since version 8.0) | Yes |
| SQL Window Functions | Yes (since version 8.0) | Yes |
| JSON Support | Yes | Yes |
| Data Masking | No | Yes. (MariaDB MaxScale) |
| Encryption | MySQL Enterprise Encryption | MariaDB Encryption |
| Database firewall | MySQL Enterprise Firewall | MaxScale Firewall |
| Auditing | MySQL Enterprise Audit | MariaDB Audit |
| Analytics | No | MariaDB ColumnStore |
| Partitioning | MySQL Partitioning | MariaDB Partitioning |
| Routing | MySQL Router | MariaDB MaxScale |
| Replication | MySQL Replication | MariaDB Replication |

## Key takeaways
- Both systems share the MySQL protocol, core storage engines (InnoDB, MyISAM, etc.), roles, virtual columns, GIS,
  JSON, CTEs and window functions.
- According to the table, MariaDB is fully open source with an open development model and ships extra storage
  engines (ColumnStore, MyRocks, Aria, Spider, ...) and features such as dynamic columns and table elimination.
- MySQL (Oracle) offers several capabilities as commercial "Enterprise" products (Monitor, Backup, Encryption,
  Firewall, Audit).

## Additional explanation (not from source)
- Some rows of the source table are outdated or appear reversed: MySQL enforces `CHECK` constraints since 8.0.16
  and supports expression `DEFAULT` values (including for `BLOB`/`TEXT`) since 8.0.13. `DELETE ... RETURNING` is a
  MariaDB feature (10.0.5+); MySQL does not support it.
