# MySQL Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/ |
| **Category** | MySQL Indexes |
| **Sample database** | none (hub page) |
| **MySQL version notes** | None stated in source |

## Overview
Indexes let MySQL jump straight to the rows holding particular column values. Without an index, MySQL has
to read the whole table to find matching rows, and that gets slower as the table grows. This hub page
groups the index tutorials into three sections.

## Section 1. Creating and Managing MySQL indexes
Explains what an index is and how to create, change and remove one.

1. **Creating indexes** (MySQL CREATE INDEX) – the index concept and how to index one or more columns.
2. **Removing indexes** (MySQL DROP INDEX) – deleting an existing index from a table.
3. **Listing table indexes** (MySQL SHOW INDEXES) – listing all or selected indexes of a table.

## Section 2. MySQL Index Types
Covers different kinds of indexes to help you pick an indexing strategy.

4. **Unique indexes** – guarantee that a column holds distinct values.
5. **Prefix indexes** – index only the leading part of a character-string column.
6. **Invisible indexes** – index visibility and how to switch an index between visible and invisible.
7. **Descending indexes** – use descending order in an index to speed up queries.
8. **Composite indexes** – multi-column indexes and when they help.
9. **Clustered indexes** – how clustered indexes work in InnoDB tables.
10. **Index cardinality** – what cardinality is and how to see it with `SHOW INDEXES`.
11. **Functional index** – indexes built on the result of an expression or function.

## Section 3. MySQL Index Hints
Index hints are for cases where the optimizer does not pick the best index for a query, or when you want
to experiment with different indexes to tune performance.

12. **USE INDEX hint** – tell the optimizer to consider only a given list of indexes.
13. **FORCE INDEX hint** – force the optimizer to use the specified indexes.

> **Added note (not from source):** this documentation set also includes "MySQL IS NULL Optimization" under
> `04_Additional_tutorials`, which is not linked from the hub page itself.
