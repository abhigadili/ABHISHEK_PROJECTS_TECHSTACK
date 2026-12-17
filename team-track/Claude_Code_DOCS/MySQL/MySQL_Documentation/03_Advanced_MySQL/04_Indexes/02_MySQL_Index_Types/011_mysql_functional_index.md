# MySQL Functional Index

| | |
|---|---|
| **Source** | https://www.mysqltutorial.org/mysql-index/mysql-functional-index/ |
| **Category** | MySQL Indexes › MySQL Index Types |
| **Sample database** | classicmodels (`orders`) |
| **MySQL version notes** | None stated in source |

## Overview
A functional index indexes the *result* of an expression or function over table columns, so queries that
filter on that same expression can use an index.

## Introduction to MySQL Functional Index
- The index stores computed values (e.g. `YEAR(orderDate)`) rather than raw column values.
- It is useful when queries apply functions to columns in their conditions.

```sql
CREATE INDEX index_name
ON table_name ((fn));
```

- `index_name` – the index's name.
- `fn` – a function or expression using the table's columns.

The double parentheses are intentional: the inner pair wraps the expression so MySQL can tell it apart from a
plain column or column prefix.

You can also add one with `ALTER TABLE`:

```sql
ALTER TABLE table_name
ADD INDEX index_name((fn));
```

## MySQL functional index example
The example uses `orders` (structure shown as a diagram in the source).

### Example 1: Query that applies YEAR() — no index
Count orders placed in 2004:

```sql
SELECT 
  COUNT(*)
FROM 
  orders 
WHERE 
  YEAR(orderDate) = 2004;
```
**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      151 |
+----------+
1 row in set (0.02 sec)
```

```sql
EXPLAIN 
SELECT 
  COUNT(*) 
FROM 
  orders 
WHERE 
  YEAR(orderDate) = 2004;
```
**Output:**
```text
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+-------------+
| id | select_type | table  | partitions | type | possible_keys | key  | key_len | ref  | rows | filtered | Extra       |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+-------------+
|  1 | SIMPLE      | orders | NULL       | ALL  | NULL          | NULL | NULL    | NULL |  326 |   100.00 | Using where |
+----+-------------+--------+------------+------+---------------+------+---------+------+------+----------+-------------+
1 row in set, 1 warning (0.02 sec)
```
`type = ALL` and `key = NULL`: a full scan of all 326 rows, no index.

### Example 2: Workaround — plain index plus rewritten query
Index `orderDate`:

```sql
CREATE INDEX idx_order_date 
ON orders(orderDate);
```

Rewrite the condition as a date range instead of `YEAR()`:

```sql
SELECT 
  COUNT(*) 
FROM 
  orders 
WHERE 
  orderDate BETWEEN '2004-01-01' 
  AND '2004-12-31';
```
**Output:**
```text
+----------+
| COUNT(*) |
+----------+
|      151 |
+----------+
1 row in set (0.01 sec)
```

Its execution plan uses `idx_order_date`:

```text
+----+-------------+--------+------------+-------+----------------+----------------+---------+------+------+----------+--------------------------+
| id | select_type | table  | partitions | type  | possible_keys  | key            | key_len | ref  | rows | filtered | Extra                    |
+----+-------------+--------+------------+-------+----------------+----------------+---------+------+------+----------+--------------------------+
|  1 | SIMPLE      | orders | NULL       | range | idx_order_date | idx_order_date | 3       | NULL |  151 |   100.00 | Using where; Using index |
+----+-------------+--------+------------+-------+----------------+----------------+---------+------+------+----------+--------------------------+
1 row in set, 1 warning (0.01 sec)
```
This works, but any query that still wraps `orderDate` in `YEAR()` cannot use `idx_order_date`.

### Example 3: Functional index on YEAR(orderDate)
```sql
CREATE INDEX idx_year 
ON orders((YEAR(orderDate)));
```

The original `YEAR()` query now uses an index:

```sql
EXPLAIN 
SELECT 
  COUNT(*) 
FROM 
  orders 
WHERE 
  YEAR(orderDate) = 2004;
```
**Output:**
```text
+----+-------------+--------+------------+------+---------------+----------+---------+-------+------+----------+-------+
| id | select_type | table  | partitions | type | possible_keys | key      | key_len | ref   | rows | filtered | Extra |
+----+-------------+--------+------------+------+---------------+----------+---------+-------+------+----------+-------+
|  1 | SIMPLE      | orders | NULL       | ref  | idx_year      | idx_year | 5       | const |  151 |   100.00 | NULL  |
+----+-------------+--------+------------+------+---------------+----------+---------+-------+------+----------+-------+
1 row in set, 1 warning (0.00 sec)
```
`key = idx_year`, `type = ref`, and only 151 rows examined.

## Key takeaways
- A functional index stores computed values of columns, so queries filtering on that expression can be
  served by an index and run faster.
- Syntax needs double parentheses: `CREATE INDEX name ON t ((expr));` or `ALTER TABLE t ADD INDEX name((expr));`.

## Additional explanation (not from source)
- Functional key parts were added in MySQL 8.0.13; they are not available in earlier versions.
- The query's expression must match the indexed expression for the index to be used.
