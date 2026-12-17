# MySQL Clustered Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-clustered-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | none |
| **MySQL version notes** | None stated in source |

## Overview
This conceptual tutorial explains what a clustered index is and how InnoDB chooses and uses one. It contains
no SQL examples.

## Introduction to the MySQL clustered index
- A normal index is a separate structure (such as a B-Tree) holding key values for fast lookups.
- A **clustered index** *is* the table: it determines the physical order in which the rows are stored.
- Rows are kept sorted by the clustered index's key columns.
- Because rows can only be physically sorted one way, a table has at most one clustered index.

## MySQL clustered indexes on InnoDB tables
- Every InnoDB table needs a clustered index; it helps InnoDB carry out `SELECT`, `INSERT`, `UPDATE` and
  `DELETE` efficiently.
- How InnoDB picks it:
  1. If the table has a **primary key**, that is the clustered index.
  2. Otherwise, the first `UNIQUE` index whose key columns are all `NOT NULL` becomes the clustered index.
  3. If neither exists, InnoDB creates a hidden clustered index called `GEN_CLUST_INDEX` on a synthetic
     column containing row IDs.
- So an InnoDB table always has exactly one clustered index.
- Every other index is a secondary (non-clustered) index. In InnoDB, each secondary index entry stores the
  row's primary key columns in addition to its own columns; MySQL uses that primary key value to find the
  full row in the clustered index.
- Consequently, a short primary key is beneficial — a long one bloats every secondary index. An
  auto-increment integer column is the usual choice.

## Key takeaways
- A clustered index is the table itself and fixes the order of its rows.
- An InnoDB table always has one clustered index (primary key, first suitable unique index, or hidden
  `GEN_CLUST_INDEX`).
