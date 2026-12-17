# MySQL Index Cardinality

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-index-cardinality/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
Index cardinality describes how many distinct values an indexed column holds. The optimizer relies on it to
plan queries, and you can see it with `SHOW INDEXES`.

## Introduction to MySQL Index Cardinality
- **Index cardinality** = how unique the values in an index column are.
- MySQL derives it from statistics stored as integers, so it is an estimate rather than an exact count.
- The optimizer uses cardinality to build the best plan for a query, and to decide whether to use an index
  in joins.
- The source notes that if the optimizer picks a low-cardinality index, this may still be more effective
  than scanning rows without an index.
- "High" and "low" cardinality are relative terms, usually judged against the table's total row count.

### Showing index cardinality
Use `SHOW INDEXES`. For the `orders` table (the `Cardinality` column is the seventh column; scroll right if
it is cut off):

```text
mysql> SHOW INDEXES FROM orders;
+--------+------------+----------------+--------------+----------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+
| Table  | Non_unique | Key_name       | Seq_in_index | Column_name    | Collation | Cardinality | Sub_part | Packed | Null | Index_type | Comment | Index_comment | Visible |
+--------+------------+----------------+--------------+----------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+
| orders |          0 | PRIMARY        |            1 | orderNumber    | A         |         326 |     NULL |   NULL |      | BTREE      |         |               | YES     |
| orders |          1 | customerNumber |            1 | customerNumber | A         |          98 |     NULL |   NULL |      | BTREE      |         |               | YES     |
+--------+------------+----------------+--------------+----------------+-----------+-------------+----------+--------+------+------------+---------+---------------+---------+
2 rows in set (0.01 sec)
```

Interpreting it:

- `orders` has two indexes: `PRIMARY` and `customerNumber`.
- `orderNumber` has cardinality 326 — high, since the table has 326 rows (every value is unique).
- `customerNumber` has cardinality 98, suggesting about 98 distinct customer numbers.

Verify the second figure:

```sql
SELECT COUNT(DISTINCT customerNumber) 
FROM orders;
```
**Output:**
```text
+--------------------------------+
| COUNT(DISTINCT customerNumber) |
+--------------------------------+
|                             98 |
+--------------------------------+
1 row in set (0.00 sec)
```

A column with high cardinality tends to be a good indexing candidate. For instance, fetching one customer's
orders should benefit from the `customerNumber` index because its cardinality is relatively high:

```sql
SELECT * FROM orders 
WHERE customerNumber = 103;
```

## Key takeaways
- Index cardinality measures the uniqueness of values in an indexed column.
- MySQL uses it (as an estimate) to optimise query plans and decide on index use.

## Additional explanation (not from source)
- Cardinality statistics can drift after heavy data changes; `ANALYZE TABLE orders;` refreshes them.
